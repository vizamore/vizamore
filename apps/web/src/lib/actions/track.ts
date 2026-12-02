"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@vizamore/db";
import { toE164 } from "@vizamore/core";
import { rateLimit } from "@vizamore/auth/ratelimit";
import { ensureTrackToken } from "@vizamore/mail";
import { clientIp } from "@/lib/session";
import { localePath, toLang } from "@/i18n/lang";

const input = z.object({
  ref: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^VZ-\d{2}-\d{5}$/, "Enter the reference as it appears in your email, like VZ-26-00042."),
  phone: z.object({ country: z.string().length(2), number: z.string().min(4).max(24) }),
});

export type TrackResult = { ok: false; errors?: Record<string, string>; message?: string };

/**
 * Track without an account: the reference plus the phone number given with
 * the enquiry. Both are needed so a reference on its own (easy to guess) never
 * opens someone else's enquiry. On a match, go to the private tracking page.
 */
export async function findEnquiry(raw: unknown): Promise<TrackResult> {
  const ip = await clientIp();
  const limit = await rateLimit(`track:ip:${ip}`, 10, 900);
  if (!limit.ok) return { ok: false, message: `Too many tries. Try again in ${Math.ceil(limit.retryAfter / 60)} minutes.` };

  const parsed = input.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.path[0] === "phone" ? "Enter the phone number you gave us." : i.message;
    return { ok: false, errors };
  }
  const e164 = toE164(parsed.data.phone);
  if (!e164) return { ok: false, errors: { phone: "That phone number doesn't look right for the country picked." } };

  const lead = await prisma.lead.findFirst({ where: { ref: parsed.data.ref, phoneE164: e164 }, select: { id: true } });
  if (!lead) return { ok: false, message: "We couldn't find an enquiry with that reference and phone number. Check both and try again." };

  const token = await ensureTrackToken(lead.id);
  // Stay in the language the form was filled in.
  redirect(localePath(`/track/${token}`, toLang((raw as { lang?: unknown } | null)?.lang)));
}
