// Review build stand-in for lib/actions/account.ts. Codes are always 123456.
import { COUNTRIES } from "@vizamore/core";
import { localePath } from "@/i18n/lang";
import { DEMO_CODE, basePath, load, save, uid } from "@/demo/store";

type StartResult =
  | { ok: true; challengeId: string; email: string; resendAfter: number }
  | { ok: false; errors?: Record<string, string>; message?: string; retryAfter?: number };
type VerifyResult = { ok: true; name: string; isNew: boolean } | { ok: false; message: string };

const validEmail = (e: string) => /^\S+@\S+\.\S+$/.test(e.trim());

export async function startSignup(input: unknown): Promise<StartResult> {
  const i = (input ?? {}) as { name?: string; email?: string; nationality?: string; leadId?: string };
  const errors: Record<string, string> = {};
  if (!i.name || i.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!i.email || !validEmail(i.email)) errors.email = "Enter a valid email address.";
  if (!i.nationality || !COUNTRIES.some((c) => c.code === i.nationality)) errors.nationality = "Pick your nationality.";
  if (Object.keys(errors).length) return { ok: false, errors };
  const s = load();
  s.pending = { id: uid(), name: i.name!.trim(), email: i.email!.trim().toLowerCase(), nationality: i.nationality!, leadId: i.leadId, purpose: "signup" };
  save(s);
  return { ok: true, challengeId: s.pending.id, email: s.pending.email, resendAfter: 5 };
}

export async function startSignin(input: unknown): Promise<StartResult> {
  const email = String((input as { email?: string })?.email ?? "").trim().toLowerCase();
  if (!validEmail(email)) return { ok: false, errors: { email: "Enter a valid email address." } };
  const s = load();
  s.pending = { id: uid(), name: s.customer?.name ?? email.split("@")[0]!, email, nationality: s.customer?.nationality ?? "AE", purpose: "signin" };
  save(s);
  return { ok: true, challengeId: s.pending.id, email, resendAfter: 5 };
}

export async function resendCode(challengeId: string): Promise<StartResult> {
  const s = load();
  if (!s.pending || s.pending.id !== challengeId) return { ok: false, message: "Start again." };
  return { ok: true, challengeId, email: s.pending.email, resendAfter: 5 };
}

export async function verifyCode(challengeId: string, code: string): Promise<VerifyResult> {
  const s = load();
  if (!s.pending || s.pending.id !== challengeId) return { ok: false, message: "That code has expired. Send a new one." };
  if (code !== DEMO_CODE) return { ok: false, message: `In the review build the code is always ${DEMO_CODE}.` };
  const isNew = !s.customer;
  s.customer = { name: s.pending.name, email: s.pending.email, nationality: s.pending.nationality, phone: s.customer?.phone ?? "" };
  s.pending = null;
  save(s);
  return { ok: true, name: s.customer.name, isNew };
}

export async function signOut(_form?: FormData) {
  const s = load();
  s.customer = null;
  save(s);
  const lang = document.documentElement.lang.startsWith("ar") ? "ar" : "en";
  window.location.assign(`${basePath}${localePath("/", lang)}/`);
}

export async function updateProfile(input: unknown): Promise<{ ok: true } | { ok: false; errors: Record<string, string> }> {
  const s = load();
  if (!s.customer) return { ok: false, errors: { form: "Sign in again." } };
  const i = (input ?? {}) as { name?: string; nationality?: string; phone?: string };
  s.customer = { ...s.customer, name: i.name?.trim() || s.customer.name, nationality: i.nationality || s.customer.nationality, phone: i.phone ?? s.customer.phone };
  save(s);
  return { ok: true };
}
