"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma, audit, getSetting, type LeadStatus } from "@vizamore/db";
import { BOARD_HINT, BOARD_LABEL, LEAD_STATUSES } from "@vizamore/core";
import { ensureTrackToken, pushToCustomer, sendMail, statusUpdateEmail, trackUrl } from "@vizamore/mail";
import { Forbidden, actionUser, assignableStaff, leadWhere, requestMeta, type StaffUser } from "@/lib/auth";

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

async function run(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof Forbidden) return { ok: false, message: e.message };
    console.error(e);
    return { ok: false, message: "Something went wrong. Try again." };
  }
}

async function scopedLead(user: StaffUser, id: string) {
  const lead = await prisma.lead.findFirst({ where: { AND: [{ id }, await leadWhere(user)] }, include: { customer: true } });
  if (!lead) throw new Forbidden("That lead isn't in your list.");
  return lead;
}

type NotifyLead = {
  id: string;
  ref: string;
  summary: string;
  customerId: string | null;
  contactEmail: string | null;
  contactName: string | null;
  customer: { email: string; name: string } | null;
};

/**
 * Tells the customer about a status change or an update: by email (their
 * account email, or the contact email staff added, with a tracking link) and
 * by push on any device they turned notifications on for.
 */
async function notifyCustomer(lead: NotifyLead, status: LeadStatus, message?: string | null) {
  if (!(await getSetting(prisma, "leads.notifyCustomerOnStatus"))) return false;
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://vizamore.com").replace(/\/$/, "");
  const to = lead.customer?.email ?? lead.contactEmail;
  const url = lead.customer ? `${site}/account#${lead.ref}` : trackUrl(await ensureTrackToken(lead.id));
  let emailed = false;
  if (to) {
    const mail = statusUpdateEmail({
      name: lead.customer?.name ?? lead.contactName ?? "",
      ref: lead.ref,
      summary: lead.summary,
      statusLabel: BOARD_LABEL[status],
      hint: BOARD_HINT[status],
      message,
      url,
    });
    await sendMail({ to, ...mail, tag: "status-update" }).then(() => (emailed = true)).catch((e) => console.error("[status-mail]", e));
  }
  if (lead.customerId) {
    await pushToCustomer(lead.customerId, { title: `${lead.ref}: ${BOARD_LABEL[status]}`, body: (message || BOARD_HINT[status]).slice(0, 140), url, tag: lead.ref }).catch(() => undefined);
  }
  return emailed;
}

const statusSchema = z.enum(LEAD_STATUSES);

export async function setLeadStatus(id: string, status: string, opts: { notify?: boolean; message?: string } = {}): Promise<ActionResult> {
  return run(async () => {
    const user = await actionUser("leads.edit");
    const next = statusSchema.parse(status);
    const lead = await scopedLead(user, id);
    if (lead.status === next) return { ok: true };
    await prisma.lead.update({
      where: { id },
      data: {
        status: next,
        firstContactAt: lead.firstContactAt ?? (lead.status === "NEW" && next !== "NEW" ? new Date() : null),
        closedAt: next === "COMPLETED" || next === "CLOSED" ? new Date() : null,
        events: {
          create: {
            type: "STATUS_CHANGED",
            actorId: user.id,
            data: { from: lead.status, to: next },
            body: opts.message?.trim() || null,
            visibleToCustomer: !!opts.message?.trim(),
          },
        },
      },
    });
    const emailed = opts.notify !== false ? await notifyCustomer(lead, next, opts.message) : false;
    revalidatePath(`/leads/${id}`);
    revalidatePath("/leads");
    return { ok: true, message: emailed ? "Status changed. The customer has been emailed." : "Status changed." };
  });
}

export async function assignLead(id: string, employeeId: string | null): Promise<ActionResult> {
  return run(async () => {
    const user = await actionUser("leads.assign");
    const lead = await scopedLead(user, id);
    let teamId = lead.teamId;
    if (employeeId) {
      const allowed = await assignableStaff(user);
      const target = allowed.find((a) => a.id === employeeId);
      if (!target) throw new Forbidden("You can't assign leads to that person.");
      teamId = target.teamId ?? teamId;
    }
    await prisma.lead.update({
      where: { id },
      data: {
        assignedToId: employeeId,
        teamId,
        events: { create: { type: "ASSIGNED", actorId: user.id, data: { from: lead.assignedToId, to: employeeId } } },
      },
    });
    revalidatePath(`/leads/${id}`);
    revalidatePath("/leads");
    return { ok: true, message: employeeId ? "Lead assigned." : "Lead unassigned." };
  });
}

export async function addLeadNote(id: string, body: string, toCustomer: boolean): Promise<ActionResult> {
  return run(async () => {
    const user = await actionUser("leads.edit");
    const text = String(body ?? "").trim();
    if (text.length < 2) return { ok: false, message: "Write something first." };
    if (text.length > 4000) return { ok: false, message: "Keep it under 4,000 characters." };
    const lead = await scopedLead(user, id);
    if (toCustomer && !lead.customerId && !lead.contactEmail) return { ok: false, message: "Add the customer's email under Contact details first (or call them): there's no account or email to send this to." };
    await prisma.leadEvent.create({
      data: { leadId: id, type: toCustomer ? "CUSTOMER_UPDATE" : "NOTE", actorId: user.id, body: text, visibleToCustomer: toCustomer },
    });
    await prisma.lead.update({ where: { id }, data: { updatedAt: new Date() } });
    if (toCustomer) await notifyCustomer(lead, lead.status, text);
    revalidatePath(`/leads/${id}`);
    return { ok: true, message: toCustomer ? "Update posted and emailed to the customer." : "Note saved." };
  });
}

export async function bulkLeads(ids: string[], change: { assignTo?: string | null; status?: string }): Promise<ActionResult> {
  return run(async () => {
    const list = z.array(z.string().max(40)).max(100).parse(ids);
    if (!list.length) return { ok: false, message: "Select some leads first." };
    let done = 0;
    for (const id of list) {
      const r = change.status !== undefined ? await setLeadStatus(id, change.status, { notify: false }) : await assignLead(id, change.assignTo ?? null);
      if (!r.ok) return { ok: false, message: `${done} updated, then: ${r.message}` };
      done++;
    }
    revalidatePath("/leads");
    return { ok: true, message: `${done} ${done === 1 ? "lead" : "leads"} updated.` };
  });
}

export async function deleteLead(id: string): Promise<ActionResult> {
  return run(async () => {
    const user = await actionUser("leads.delete");
    const lead = await scopedLead(user, id);
    await prisma.lead.delete({ where: { id } });
    const { ip } = await requestMeta();
    await audit(prisma, { actorId: user.id, action: "lead.deleted", entity: "lead", entityId: id, summary: `Deleted lead ${lead.ref} (${lead.summary})`, ip });
    revalidatePath("/leads");
    return { ok: true, message: `${lead.ref} deleted.` };
  });
}
