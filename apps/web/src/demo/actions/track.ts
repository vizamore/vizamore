// Review build stand-in for lib/actions/track.ts: finds enquiries made in this browser.
import { toE164 } from "@vizamore/core";
import { basePath, load } from "@/demo/store";
import { localePath, toLang } from "@/i18n/lang";

export type TrackResult = { ok: false; errors?: Record<string, string>; message?: string };

export async function findEnquiry(raw: unknown): Promise<TrackResult> {
  const i = (raw ?? {}) as { ref?: string; phone?: { country: string; number: string }; lang?: string };
  const ref = String(i.ref ?? "").trim().toUpperCase();
  if (!/^VZ-\d{2}-\d{5}$/.test(ref)) return { ok: false, errors: { ref: "Enter the reference as it appears in your email, like VZ-26-00042." } };
  const e164 = i.phone ? toE164(i.phone) : null;
  if (!e164) return { ok: false, errors: { phone: "Enter the phone number you gave us." } };
  const lead = load().leads.find((l) => l.ref === ref && l.phoneE164 === e164);
  if (!lead) {
    return { ok: false, message: "No match. In the review build, tracking finds enquiries sent from this browser: send one from the home page first." };
  }
  window.location.assign(`${basePath}${localePath("/track/demo/", toLang(i.lang))}?t=${encodeURIComponent(lead.token)}`);
  return new Promise(() => undefined);
}
