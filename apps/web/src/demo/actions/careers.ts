// Review build stand-in for lib/actions/careers.ts: accepts the form, sends nothing.
export type ApplyResult = { ok: true } | { ok: false; errors?: Record<string, string>; message?: string };

export async function applyForJob(form: FormData): Promise<ApplyResult> {
  const errors: Record<string, string> = {};
  if (String(form.get("name") ?? "").trim().length < 2) errors.name = "Enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(String(form.get("email") ?? ""))) errors.email = "Enter a valid email address.";
  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) errors.cv = "Attach your CV as a PDF.";
  if (Object.keys(errors).length) return { ok: false, errors };
  await new Promise((r) => setTimeout(r, 500));
  return { ok: true };
}
