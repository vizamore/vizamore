"use server";

import { z } from "zod";
import { prisma, nextLeadRef, getSetting, setSetting, type Prisma } from "@vizamore/db";
import {
  enquiryDates,
  enquiryDestination,
  enquiryMeta,
  enquirySchema,
  formatRange,
  formatDay,
  formatPhone,
  SERVICE_LABEL,
  summariseEnquiry,
  type EnquiryDetails,
  type Service,
} from "@vizamore/core";
import { rateLimit } from "@vizamore/auth/ratelimit";
import { leadAlertEmail, sendMail } from "@vizamore/mail";
import { clientIp, currentCustomer } from "@/lib/session";

export type EnquiryResult =
  | { ok: true; ref: string; leadId: string; summary: string; signedIn: boolean; customerName?: string }
  | { ok: false; errors?: Record<string, string>; message?: string };

/** Which sales team picks up each service by default. */
const TEAM_FOR: Record<Service, string> = {
  visa: "Visa desk",
  insurance: "Visa desk",
  tour: "Holidays desk",
  flight: "Holidays desk",
  hotel: "Holidays desk",
};

function issuesToErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = i.path.join(".") || "form";
    if (!out[key]) out[key] = i.message;
  }
  return out;
}

export async function submitEnquiry(input: unknown, metaInput: unknown): Promise<EnquiryResult> {
  const meta = enquiryMeta.safeParse(metaInput);
  if (!meta.success) return { ok: false, message: "Something went wrong. Please try again." };

  // Bots fill the hidden field or post instantly; answer as if it worked.
  const tooFast = meta.data.startedAt && Date.now() - meta.data.startedAt < 2000;
  if (meta.data.website || tooFast) {
    return { ok: true, ref: "VZ-00-00000", leadId: "", summary: "", signedIn: false };
  }

  const ip = await clientIp();
  const ipLimit = await rateLimit(`enquiry:ip:${ip}`, 8, 600);
  if (!ipLimit.ok) {
    return { ok: false, message: `Too many enquiries from this connection. Try again in ${Math.ceil(ipLimit.retryAfter / 60)} minutes, or call us.` };
  }

  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: issuesToErrors(parsed.error.issues) };
  const enquiry = parsed.data;

  const phoneLimit = await rateLimit(`enquiry:phone:${enquiry.phone.e164}`, 5, 3600);
  if (!phoneLimit.ok) {
    return { ok: false, message: "We already have several enquiries from this number. A consultant will call you shortly." };
  }

  const { phone, ...rest } = enquiry;
  const details = rest as EnquiryDetails;
  const dates = enquiryDates(details);
  const customer = await currentCustomer();

  let pkgId: string | null = null;
  if (meta.data.packageSlug) {
    const pkg = await prisma.tourPackage.findUnique({ where: { slug: meta.data.packageSlug }, select: { id: true } });
    pkgId = pkg?.id ?? null;
  }

  const team = await prisma.team.findFirst({ where: { name: TEAM_FOR[details.service] }, select: { id: true } });
  const assignee = await pickRoundRobin(team?.id ?? null);

  const ref = await nextLeadRef(prisma);
  const summary = summariseEnquiry(details);
  const lead = await prisma.lead.create({
    data: {
      ref,
      service: details.service,
      details: details as unknown as Prisma.InputJsonValue,
      summary,
      destination: enquiryDestination(details),
      travelFrom: dates.from ?? null,
      travelTo: dates.to ?? null,
      phoneE164: phone.e164,
      phoneCountry: phone.country,
      source: meta.data.source,
      packageId: pkgId,
      customerId: customer?.id ?? null,
      teamId: team?.id ?? null,
      assignedToId: assignee,
      events: {
        create: [
          { type: "CREATED", body: `Enquiry sent from the website (${meta.data.source})` },
          ...(assignee ? [{ type: "ASSIGNED" as const, data: { to: assignee, rule: "round-robin" } }] : []),
          ...(customer ? [{ type: "CUSTOMER_LINKED" as const, data: { customerId: customer.id } }] : []),
        ],
      },
    },
  });

  // Alert sales; never let a mail problem lose the enquiry.
  const alertTo = await getSetting(prisma, "leads.alertEmail");
  if (alertTo) {
    const teamUrl = (process.env.NEXT_PUBLIC_TEAM_URL || "https://team.vizamore.com").replace(/\/$/, "");
    const mail = leadAlertEmail({
      ref,
      service: SERVICE_LABEL[details.service],
      summary,
      phone: formatPhone(phone.e164),
      dates: dates.from ? (dates.to ? formatRange(dates.from, dates.to) : formatDay(dates.from)) : undefined,
      source: meta.data.source,
      leadUrl: `${teamUrl}/leads/${lead.id}`,
    });
    sendMail({ to: alertTo, ...mail, tag: "lead-alert" }).catch((e) => console.error("[lead-alert]", e));
  }

  return { ok: true, ref, leadId: lead.id, summary, signedIn: !!customer, customerName: customer?.name };
}

/** Next active sales person in the team, when round-robin is switched on. */
async function pickRoundRobin(teamId: string | null): Promise<string | null> {
  if (!teamId) return null;
  if (!(await getSetting(prisma, "leads.roundRobin"))) return null;
  const people = await prisma.employee.findMany({
    where: { teamId, status: "ACTIVE", portalAccess: true, role: { permissions: { has: "leads.view.own" } } },
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  if (!people.length) return null;
  const cursor = await getSetting(prisma, "leads.roundRobinCursor");
  const idx = people.findIndex((p) => p.id === cursor);
  const next = people[(idx + 1) % people.length]!;
  await setSetting(prisma, "leads.roundRobinCursor", next.id);
  return next.id;
}
