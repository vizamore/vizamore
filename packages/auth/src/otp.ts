import { prisma, type OtpPurpose } from "@vizamore/db";
import { hashPassword, sixDigitCode, verifyPassword } from "./crypto";
import { rateLimit } from "./ratelimit";

export const OTP_TTL_SECONDS = 10 * 60;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_SECONDS = 60;

export type OtpStartResult =
  | { ok: true; challengeId: string; code: string; resendAfter: number }
  | { ok: false; reason: "too-soon"; retryAfter: number }
  | { ok: false; reason: "rate-limited"; retryAfter: number };

/**
 * Creates a challenge and returns the plain code for the caller to email.
 * At most one code per email per minute and eight per hour.
 */
export async function startOtp(input: {
  email: string;
  purpose: OtpPurpose;
  name?: string;
  nationality?: string;
  leadId?: string;
}): Promise<OtpStartResult> {
  const email = input.email.trim().toLowerCase();

  const last = await prisma.otpChallenge.findFirst({ where: { email }, orderBy: { createdAt: "desc" } });
  if (last) {
    const age = (Date.now() - last.createdAt.getTime()) / 1000;
    if (age < OTP_RESEND_SECONDS) return { ok: false, reason: "too-soon", retryAfter: Math.ceil(OTP_RESEND_SECONDS - age) };
  }
  const hourly = await rateLimit(`otp:email:${email}`, 8, 3600);
  if (!hourly.ok) return { ok: false, reason: "rate-limited", retryAfter: hourly.retryAfter };

  // Older unused codes for this email stop working once a new one is sent.
  await prisma.otpChallenge.updateMany({ where: { email, consumedAt: null }, data: { consumedAt: new Date() } });

  const code = sixDigitCode();
  const challenge = await prisma.otpChallenge.create({
    data: {
      email,
      purpose: input.purpose,
      codeHash: await hashPassword(code),
      expiresAt: new Date(Date.now() + OTP_TTL_SECONDS * 1000),
      name: input.name,
      nationality: input.nationality,
      leadId: input.leadId,
    },
  });
  return { ok: true, challengeId: challenge.id, code, resendAfter: OTP_RESEND_SECONDS };
}

export type OtpVerifyResult =
  | { ok: true; email: string; purpose: OtpPurpose; name: string | null; nationality: string | null; leadId: string | null }
  | { ok: false; reason: "invalid" | "expired" | "too-many-attempts" | "not-found"; attemptsLeft?: number };

export async function verifyOtp(challengeId: string, code: string): Promise<OtpVerifyResult> {
  const c = await prisma.otpChallenge.findUnique({ where: { id: challengeId } });
  if (!c || c.consumedAt) return { ok: false, reason: "not-found" };
  if (c.expiresAt < new Date()) return { ok: false, reason: "expired" };
  if (c.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, reason: "too-many-attempts" };

  // Count the attempt before checking so parallel guesses can't skip the limit.
  const updated = await prisma.otpChallenge.update({ where: { id: c.id }, data: { attempts: { increment: 1 } } });
  const good = /^\d{6}$/.test(code) && (await verifyPassword(code, c.codeHash));
  if (!good) {
    const left = OTP_MAX_ATTEMPTS - updated.attempts;
    return left <= 0 ? { ok: false, reason: "too-many-attempts" } : { ok: false, reason: "invalid", attemptsLeft: left };
  }

  const consumed = await prisma.otpChallenge.updateMany({ where: { id: c.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (consumed.count !== 1) return { ok: false, reason: "not-found" };
  return { ok: true, email: c.email, purpose: c.purpose, name: c.name, nationality: c.nationality, leadId: c.leadId };
}
