// Review build stand-in for lib/actions/enquiry.ts (same exports, no server).
import { enquiryDates, enquirySchema, formatDay, formatRange, summariseEnquiry, type EnquiryDetails } from "@vizamore/core";
import { load, save, uid } from "@/demo/store";

export type EnquiryResult =
  | { ok: true; ref: string; leadId: string; summary: string; signedIn: boolean; customerName?: string }
  | { ok: false; errors?: Record<string, string>; message?: string };

export async function submitEnquiry(input: unknown, _meta: unknown): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".") || "form"] ??= i.message;
    return { ok: false, errors };
  }
  const d = parsed.data as unknown as EnquiryDetails & { phone: { country: string; e164: string } };
  const e164 = d.phone.e164;
  const s = load();
  const ref = `VZ-26-${String(90000 + s.leads.length + 1).padStart(5, "0")}`;
  const summary = summariseEnquiry(d);
  const span = enquiryDates(d);
  const lead = {
    id: uid(),
    ref,
    service: d.service,
    summary,
    phoneE164: e164,
    status: "NEW" as const,
    createdAt: new Date().toISOString(),
    token: uid() + uid(),
    dates: span.from ? (span.to ? formatRange(span.from, span.to) : formatDay(span.from)) : null,
    details: d,
    from: span.from ?? null,
    to: span.to ?? null,
  };
  s.leads.unshift(lead);
  save(s);
  await new Promise((r) => setTimeout(r, 500));
  return { ok: true, ref, leadId: lead.id, summary, signedIn: !!s.customer, customerName: s.customer?.name };
}
