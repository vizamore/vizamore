"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit } from "@vizamore/db";
import { COUNTRIES } from "@vizamore/core";
import { ensureTrackToken, loadThread, markThreadRead, postMessage, sendMail, trackingLinkEmail, trackUrl, type PostResult, type ThreadMessage } from "@vizamore/mail";
import { Forbidden, actionUser, currentStaff, customerWhere, leadWhere, requestMeta, type StaffUser } from "@/lib/auth";
import type { ActionResult } from "./leads";

async function scopedLead(user: StaffUser, id: string) {
  const lead = await prisma.lead.findFirst({ where: { AND: [{ id }, await leadWhere(user)] }, include: { customer: true } });
  if (!lead) throw new Forbidden("That lead isn't in your list.");
  return lead;
}

async function scopedCustomer(user: StaffUser, id: string) {
  const c = await prisma.customer.findFirst({ where: { AND: [{ id }, await customerWhere(user)] } });
  if (!c) throw new Forbidden("That customer isn't in your list.");
  return c;
}

async function guarded<T extends { ok: boolean }>(fn: () => Promise<T>): Promise<T | { ok: false; message: string }> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Something went wrong. Try again." };
  }
}

// ------------------------------------------------------------------ contact details

const contactSchema = z.object({
  name: z.string().trim().max(120),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("That email doesn't look right.").max(200)]),
  nationality: z.union([z.literal(""), z.string().length(2)]),
});

/** Staff fill in or correct the enquirer's name, email and nationality on a lead. */
export async function updateLeadContact(id: string, raw: unknown): Promise<ActionResult> {
  return guarded(async () => {
    const user = await actionUser("leads.edit");
    const lead = await scopedLead(user, id);
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) return { ok: false as const, message: parsed.error.issues[0]!.message };
    const { name, email, nationality } = parsed.data;
    if (nationality && !COUNTRIES.some((c) => c.code === nationality)) return { ok: false as const, message: "Pick a nationality from the list." };
    const next = { contactName: name || null, contactEmail: email || null, contactNationality: nationality || null };
    const changed = (Object.keys(next) as (keyof typeof next)[]).filter((k) => (lead[k] ?? null) !== next[k]);
    if (!changed.length) return { ok: true as const, message: "Nothing changed." };
    await prisma.lead.update({
      where: { id },
      data: { ...next, events: { create: { type: "DETAILS_UPDATED", actorId: user.id, data: { fields: changed } } } },
    });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "lead.contact_updated", entity: "lead", entityId: id, summary: `Updated contact details on ${lead.ref} (${changed.join(", ")})`, ip });
    revalidatePath(`/leads/${id}`);
    return { ok: true as const, message: "Contact details saved." };
  });
}

// ------------------------------------------------------------------ tracking link

/** The lead's private tracking link (created on first request). */
export async function getTrackingLink(id: string): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  return guarded(async () => {
    const user = await actionUser("leads.view.all", "leads.view.team", "leads.view.own");
    const lead = await scopedLead(user, id);
    return { ok: true as const, url: trackUrl(await ensureTrackToken(lead.id)) };
  });
}

/** Emails the tracking link to the customer's account email or the lead's contact email. */
export async function sendTrackingLink(id: string): Promise<ActionResult> {
  return guarded(async () => {
    const user = await actionUser("leads.edit");
    const lead = await scopedLead(user, id);
    const to = lead.contactEmail ?? lead.customer?.email ?? null;
    if (!to) return { ok: false as const, message: "Add the customer's email under Contact details first." };
    const url = trackUrl(await ensureTrackToken(lead.id));
    const mail = trackingLinkEmail({ name: lead.contactName ?? lead.customer?.name, ref: lead.ref, summary: lead.summary, url });
    await sendMail({ to, ...mail, tag: "tracking-link" });
    await prisma.leadEvent.create({ data: { leadId: id, type: "TRACKING_LINK_SENT", actorId: user.id, data: { to } } });
    revalidatePath(`/leads/${id}`);
    return { ok: true as const, message: `Tracking link emailed to ${to}.` };
  });
}

// ------------------------------------------------------------------ messages

export type StaffScope = { kind: "lead"; id: string } | { kind: "customer"; id: string };

async function target(user: StaffUser, scope: StaffScope): Promise<{ leadId: string } | { customerId: string }> {
  if (scope.kind === "lead") return { leadId: (await scopedLead(user, scope.id)).id };
  return { customerId: (await scopedCustomer(user, scope.id)).id };
}

export async function sendStaffMessage(scope: StaffScope, form: FormData): Promise<PostResult> {
  return guarded(async () => {
    const user = await actionUser(scope.kind === "lead" ? "leads.edit" : "customers.edit");
    const t = await target(user, scope);
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    const res = await postMessage({ ...t, author: "STAFF", staffId: user.id, body: String(form.get("body") ?? ""), files });
    if (res.ok && "leadId" in t) await prisma.lead.update({ where: { id: t.leadId }, data: { updatedAt: new Date() } });
    return res;
  });
}

export async function fetchStaffThread(scope: StaffScope): Promise<ThreadMessage[]> {
  const user = await currentStaff();
  if (!user) return [];
  try {
    const t = await target(user, scope);
    await markThreadRead(t, "STAFF");
    return loadThread(t);
  } catch {
    return [];
  }
}
