// Enquiry and profile conversations between customers and staff, tracking
// links, and the notifications both send. Used by the public site and the
// staff portal; each app checks who may act before calling in here.
import { randomBytes } from "node:crypto";
import { getSetting, prisma, type MessageAuthor } from "@vizamore/db";
import { ATTACH_MAX_FILES, AttachmentError, saveAttachment, type StoredFile } from "./files";
import { sendMail } from "./outbound";
import { sendPush, type PushPayload } from "./push";
import { customerMessageAlertEmail, newMessageEmail } from "./templates";

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://vizamore.com").replace(/\/$/, "");
const team = () => (process.env.NEXT_PUBLIC_TEAM_URL || "https://team.vizamore.com").replace(/\/$/, "");

/** The lead's tracking token, created the first time it is needed. */
export async function ensureTrackToken(leadId: string): Promise<string> {
  const lead = await prisma.lead.findUniqueOrThrow({ where: { id: leadId }, select: { trackToken: true } });
  if (lead.trackToken) return lead.trackToken;
  const token = randomBytes(18).toString("base64url");
  await prisma.lead.update({ where: { id: leadId }, data: { trackToken: token } });
  return token;
}

export const trackUrl = (token: string) => `${site()}/track/${token}`;

export type ThreadMessage = {
  id: string;
  author: MessageAuthor;
  staffName: string | null;
  body: string;
  createdAt: string;
  attachments: { id: string; fileName: string; mime: string; size: number }[];
};

/** A thread, oldest first: one enquiry's, or a customer's profile thread. */
export async function loadThread(where: { leadId: string } | { customerId: string }): Promise<ThreadMessage[]> {
  const rows = await prisma.message.findMany({
    where: "leadId" in where ? { leadId: where.leadId } : { customerId: where.customerId, leadId: null },
    orderBy: { createdAt: "asc" },
    take: 300,
    include: { staff: { select: { name: true } }, attachments: { select: { id: true, fileName: true, mime: true, size: true } } },
  });
  return rows.map((m) => ({
    id: m.id,
    author: m.author,
    staffName: m.staff?.name ?? null,
    body: m.body,
    createdAt: m.createdAt.toISOString(),
    attachments: m.attachments,
  }));
}

/** Marks the other side's messages in a thread as read by this side. */
export async function markThreadRead(where: { leadId: string } | { customerId: string }, reader: MessageAuthor) {
  const base = "leadId" in where ? { leadId: where.leadId } : { customerId: where.customerId, leadId: null };
  if (reader === "CUSTOMER") {
    await prisma.message.updateMany({ where: { ...base, author: "STAFF", readByCustomerAt: null }, data: { readByCustomerAt: new Date() } });
  } else {
    await prisma.message.updateMany({ where: { ...base, author: "CUSTOMER", readByStaffAt: null }, data: { readByStaffAt: new Date() } });
  }
}

export type PostResult = { ok: true; message: ThreadMessage } | { ok: false; message: string };

/**
 * Posts a message (with up to five files) to an enquiry or a profile thread
 * and notifies the other side: the customer by email and push, staff by email
 * to the assigned consultant (or the sales inbox).
 */
export async function postMessage(input: {
  leadId?: string | null;
  customerId?: string | null;
  author: MessageAuthor;
  staffId?: string | null;
  body: string;
  files: File[];
}): Promise<PostResult> {
  const body = input.body.trim().slice(0, 5000);
  const files = input.files.filter((f) => f && f.size > 0);
  if (!body && !files.length) return { ok: false, message: "Write a message or attach a file." };
  if (files.length > ATTACH_MAX_FILES) return { ok: false, message: `Attach up to ${ATTACH_MAX_FILES} files at a time.` };

  let stored: StoredFile[];
  try {
    stored = await Promise.all(files.map((f) => saveAttachment(f, { allowZip: input.author === "STAFF" })));
  } catch (e) {
    if (e instanceof AttachmentError) return { ok: false, message: e.message };
    throw e;
  }

  const lead = input.leadId
    ? await prisma.lead.findUnique({
        where: { id: input.leadId },
        include: { customer: true, assignedTo: { select: { name: true, email: true } } },
      })
    : null;
  if (input.leadId && !lead) return { ok: false, message: "That enquiry doesn't exist." };
  const customerId = lead ? lead.customerId : (input.customerId ?? null);
  const customer = lead?.customer ?? (customerId ? await prisma.customer.findUnique({ where: { id: customerId } }) : null);

  const created = await prisma.message.create({
    data: {
      leadId: lead?.id ?? null,
      customerId: customerId,
      author: input.author,
      staffId: input.author === "STAFF" ? (input.staffId ?? null) : null,
      body,
      readByStaffAt: input.author === "STAFF" ? new Date() : null,
      readByCustomerAt: input.author === "CUSTOMER" ? new Date() : null,
      attachments: { create: stored },
    },
    include: { staff: { select: { name: true } }, attachments: { select: { id: true, fileName: true, mime: true, size: true } } },
  });

  const preview = body || `${stored.length} file${stored.length === 1 ? "" : "s"} shared`;
  try {
    if (input.author === "STAFF") {
      const to = customer?.email ?? lead?.contactEmail ?? null;
      const url = customer ? `${site()}/account${lead ? `#${lead.ref}` : "#messages"}` : lead ? `${site()}/track/${await ensureTrackToken(lead.id)}` : `${site()}/account`;
      const from = created.staff?.name ? `${created.staff.name} at Vizamore` : "Your Vizamore consultant";
      if (to) {
        const mail = newMessageEmail({ name: customer?.name ?? lead?.contactName, ref: lead?.ref, from, preview, url, files: stored.length });
        await sendMail({ to, ...mail, tag: "message" });
      }
      if (customerId) await pushToCustomer(customerId, { title: lead ? `New message on ${lead.ref}` : "New message from Vizamore", body: preview.slice(0, 140), url, tag: lead?.ref ?? "profile" });
    } else {
      const to = lead?.assignedTo?.email || (await getSetting(prisma, "leads.alertEmail"));
      if (to) {
        const who = customer?.name ?? lead?.contactName ?? "A customer";
        const url = lead ? `${team()}/leads/${lead.id}#messages` : `${team()}/customers/${customerId}#messages`;
        const mail = customerMessageAlertEmail({ customer: who, ref: lead?.ref, preview, url, files: stored.length });
        await sendMail({ to, ...mail, tag: "message-alert" });
      }
    }
  } catch {
    // The message is saved; a failed notification must not lose it.
  }

  return {
    ok: true,
    message: {
      id: created.id,
      author: created.author,
      staffName: created.staff?.name ?? null,
      body: created.body,
      createdAt: created.createdAt.toISOString(),
      attachments: created.attachments,
    },
  };
}

/** Push to every device the customer turned notifications on for; prunes dead ones. */
export async function pushToCustomer(customerId: string, payload: PushPayload) {
  const subs = await prisma.pushSubscription.findMany({ where: { customerId }, select: { endpoint: true, p256dh: true, auth: true } });
  const gone = await sendPush(subs, payload);
  if (gone.length) await prisma.pushSubscription.deleteMany({ where: { endpoint: { in: gone } } });
}
