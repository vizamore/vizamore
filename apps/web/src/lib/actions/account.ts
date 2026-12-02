"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@vizamore/db";
import { COUNTRIES, toE164 } from "@vizamore/core";
import { createCustomerSession, endCustomerSession, OTP_RESEND_SECONDS, startOtp, verifyOtp } from "@vizamore/auth";
import { rateLimit } from "@vizamore/auth/ratelimit";
import { otpEmail, sendMail, welcomeEmail } from "@vizamore/mail";
import { localePath, toLang } from "@/i18n/lang";
import { clearCustomerCookie, clientIp, currentCustomer, setCustomerCookie, userAgent } from "@/lib/session";

const NATIONALITIES = new Set(COUNTRIES.filter((c) => c.nationality).map((c) => c.code));

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);

const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  email,
  nationality: z.string().refine((c) => NATIONALITIES.has(c), "Pick your nationality."),
  leadId: z.string().max(40).optional(),
});

type StartResult =
  | { ok: true; challengeId: string; email: string; resendAfter: number }
  | { ok: false; errors?: Record<string, string>; message?: string; retryAfter?: number };

async function guard(key: string) {
  const ip = await clientIp();
  const r = await rateLimit(`${key}:ip:${ip}`, 12, 900);
  return r.ok ? null : `Too many attempts. Try again in ${Math.ceil(r.retryAfter / 60)} minutes.`;
}

/** Step 1 after an enquiry: name, email, nationality. Sends a code. */
export async function startSignup(input: unknown): Promise<StartResult> {
  const blocked = await guard("signup");
  if (blocked) return { ok: false, message: blocked };
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, errors };
  }
  const { name, nationality, leadId } = parsed.data;
  const addr = parsed.data.email;
  const existing = await prisma.customer.findUnique({ where: { email: addr } });
  const started = await startOtp({ email: addr, purpose: existing ? "SIGNIN" : "SIGNUP", name, nationality, leadId });
  if (!started.ok) {
    return {
      ok: false,
      retryAfter: started.retryAfter,
      message: started.reason === "too-soon" ? `We just sent a code. You can ask for another in ${started.retryAfter} seconds.` : "Too many codes requested. Try again later.",
    };
  }
  const mail = otpEmail({ code: started.code, name, purpose: existing ? "signin" : "signup" });
  await sendMail({ to: addr, ...mail, tag: "otp" });
  return { ok: true, challengeId: started.challengeId, email: addr, resendAfter: started.resendAfter };
}

/** Returning customers: email only. */
export async function startSignin(input: unknown): Promise<StartResult> {
  const blocked = await guard("signin");
  if (blocked) return { ok: false, message: blocked };
  const parsed = z.object({ email }).safeParse(input);
  if (!parsed.success) return { ok: false, errors: { email: parsed.error.issues[0]!.message } };
  const addr = parsed.data.email;
  const customer = await prisma.customer.findUnique({ where: { email: addr } });
  const started = await startOtp({ email: addr, purpose: "SIGNIN" });
  if (!started.ok) {
    return { ok: false, retryAfter: started.retryAfter, message: started.reason === "too-soon" ? `We just sent a code. Ask for another in ${started.retryAfter} seconds.` : "Too many codes requested. Try again later." };
  }
  // Same response whether or not the account exists, so emails can't be probed.
  if (customer) {
    const mail = otpEmail({ code: started.code, name: customer.name, purpose: "signin" });
    await sendMail({ to: addr, ...mail, tag: "otp" });
  }
  return { ok: true, challengeId: started.challengeId, email: addr, resendAfter: started.resendAfter };
}

export async function resendCode(challengeId: string): Promise<StartResult> {
  const blocked = await guard("resend");
  if (blocked) return { ok: false, message: blocked };
  const old = await prisma.otpChallenge.findUnique({ where: { id: String(challengeId).slice(0, 40) } });
  if (!old) return { ok: false, message: "Start again with your email." };
  const customer = await prisma.customer.findUnique({ where: { email: old.email } });
  const started = await startOtp({
    email: old.email,
    purpose: old.purpose,
    name: old.name ?? undefined,
    nationality: old.nationality ?? undefined,
    leadId: old.leadId ?? undefined,
  });
  if (!started.ok) return { ok: false, retryAfter: started.retryAfter, message: `You can ask for another code in ${started.retryAfter} seconds.` };
  if (old.purpose === "SIGNUP" || customer) {
    const mail = otpEmail({ code: started.code, name: old.name ?? customer?.name, purpose: old.purpose === "SIGNUP" ? "signup" : "signin" });
    await sendMail({ to: old.email, ...mail, tag: "otp" });
  }
  return { ok: true, challengeId: started.challengeId, email: old.email, resendAfter: OTP_RESEND_SECONDS };
}

type VerifyResult = { ok: true; name: string; isNew: boolean } | { ok: false; message: string };

export async function verifyCode(challengeId: string, code: string): Promise<VerifyResult> {
  const blocked = await guard("verify");
  if (blocked) return { ok: false, message: blocked };
  const res = await verifyOtp(String(challengeId).slice(0, 40), String(code).trim());
  if (!res.ok) {
    const message =
      res.reason === "invalid"
        ? `That code didn't work. ${res.attemptsLeft} ${res.attemptsLeft === 1 ? "try" : "tries"} left.`
        : res.reason === "expired"
          ? "That code has expired. Send a new one."
          : res.reason === "too-many-attempts"
            ? "Too many wrong codes. Send a new one."
            : "That code didn't work. Send a new one.";
    return { ok: false, message };
  }

  let customer = await prisma.customer.findUnique({ where: { email: res.email } });
  let isNew = false;
  if (!customer) {
    if (res.purpose !== "SIGNUP" || !res.name || !res.nationality) {
      return { ok: false, message: "That code didn't work. Send a new one." };
    }
    customer = await prisma.customer.create({
      data: { email: res.email, name: res.name, nationality: res.nationality, emailVerifiedAt: new Date() },
    });
    isNew = true;
  } else if (!customer.emailVerifiedAt) {
    customer = await prisma.customer.update({ where: { id: customer.id }, data: { emailVerifiedAt: new Date() } });
  }

  // Attach the enquiry this signup started from: only an unclaimed lead from the last two hours.
  const linked: { ref: string; summary: string }[] = [];
  if (res.leadId) {
    const lead = await prisma.lead.findFirst({
      where: { id: res.leadId, customerId: null, createdAt: { gt: new Date(Date.now() - 2 * 3600_000) } },
    });
    if (lead) {
      await prisma.lead.update({
        where: { id: lead.id },
        data: {
          customerId: customer.id,
          events: { create: { type: "CUSTOMER_LINKED", data: { customerId: customer.id } } },
        },
      });
      if (!customer.phoneE164) await prisma.customer.update({ where: { id: customer.id }, data: { phoneE164: lead.phoneE164 } });
      linked.push({ ref: lead.ref, summary: lead.summary });
    }
  }

  const session = await createCustomerSession(customer.id, await userAgent());
  await setCustomerCookie(session.token, session.expiresAt);

  if (isNew) {
    const mail = welcomeEmail({ name: customer.name, refs: linked });
    sendMail({ to: customer.email, ...mail, tag: "welcome" }).catch((e) => console.error("[welcome]", e));
  }
  return { ok: true, name: customer.name, isNew };
}

export async function signOut(form?: FormData) {
  const token = await clearCustomerCookie();
  await endCustomerSession(token);
  redirect(localePath("/", toLang(form?.get("lang"))));
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  nationality: z.string().refine((c) => NATIONALITIES.has(c), "Pick your nationality."),
  phone: z.object({ country: z.string().length(2), number: z.string().max(24) }),
});

export async function updateProfile(input: unknown): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const customer = await currentCustomer();
  if (!customer) return { ok: false, errors: { form: "Sign in again." } };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0] ?? "form")] ??= i.message;
    return { ok: false, errors };
  }
  let phoneE164: string | null = null;
  if (parsed.data.phone.number.trim()) {
    phoneE164 = toE164(parsed.data.phone);
    if (!phoneE164) return { ok: false, errors: { phone: "Check the number. It doesn't look right for that country." } };
  }
  await prisma.customer.update({
    where: { id: customer.id },
    data: { name: parsed.data.name, nationality: parsed.data.nationality, phoneE164 },
  });
  return { ok: true };
}
