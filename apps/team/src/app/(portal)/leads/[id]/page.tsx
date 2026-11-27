import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { prisma } from "@vizamore/db";
import {
  COUNTRIES, SERVICE_LABEL, STATUS_LABEL, destinationLabel, formatDay, formatPhone, formatRange, type EnquiryDetails, type LeadStatus,
} from "@vizamore/core";
import { assignableStaff, leadWhere, requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, Dl, LeadStatusPill } from "@/components/bits";
import { LeadControls, LeadComposer, DeleteLeadButton } from "./controls";
import { ContactPanel } from "./contact-panel";
import { StaffConversation } from "@/components/staff-conversation";
import { loadThread, markThreadRead } from "@vizamore/mail";

export async function generateMetadata({ params }: PageProps<"/leads/[id]">): Promise<Metadata> {
  const l = await prisma.lead.findUnique({ where: { id: (await params).id }, select: { ref: true } });
  return { title: l?.ref ?? "Lead" };
}

const country = (c: string) => destinationLabel(c);

function detailRows(d: EnquiryDetails) {
  switch (d.service) {
    case "visa":
      return [
        { k: "Destination", v: country(d.destination) },
        { k: "Purpose", v: d.purpose === "tourist" ? "Tourist" : "Business" },
      ];
    case "tour":
      return [
        { k: "Destinations", v: d.destinations.map((x) => (x.length === 2 ? country(x) : x)).join(", ") },
        { k: "Travel dates", v: formatRange(d.dateFrom, d.dateTo) },
      ];
    case "flight":
      return [
        { k: "Trip", v: d.tripType === "return" ? "Round trip" : "One way" },
        { k: "From", v: d.from },
        { k: "To", v: d.to },
        { k: d.tripType === "return" ? "Dates" : "Date", v: d.returnDate ? formatRange(d.departDate, d.returnDate) : formatDay(d.departDate) },
      ];
    case "hotel":
      return [
        { k: "Location", v: d.location },
        { k: "Dates", v: formatRange(d.checkIn, d.checkOut) },
        { k: "Nights", v: String(d.nights) },
      ];
    case "insurance":
      return [
        { k: "Countries", v: d.countries.map(country).join(", ") },
        { k: "Cover dates", v: formatRange(d.dateFrom, d.dateTo) },
      ];
  }
}

const EVENT_TEXT: Record<string, string> = {
  CREATED: "Enquiry received",
  ASSIGNED: "Assignment changed",
  STATUS_CHANGED: "Status changed",
  NOTE: "Internal note",
  CUSTOMER_UPDATE: "Update sent to customer",
  CUSTOMER_LINKED: "Linked to customer account",
  EMAIL_SENT: "Email sent",
  DETAILS_UPDATED: "Contact details updated",
  TRACKING_LINK_SENT: "Tracking link emailed",
};

export default async function LeadPage({ params }: PageProps<"/leads/[id]">) {
  const user = await requirePerm("leads.view.all", "leads.view.team", "leads.view.own");
  const { id } = await params;
  const lead = await prisma.lead.findFirst({
    where: { AND: [{ id }, await leadWhere(user)] },
    include: {
      assignedTo: { select: { id: true, name: true } },
      team: { select: { name: true } },
      customer: true,
      package: { select: { title: true, slug: true } },
      events: { orderBy: { createdAt: "desc" }, include: { actor: { select: { name: true } } } },
    },
  });
  if (!lead) notFound();
  const staff = await assignableStaff(user);
  const names = new Map(staff.map((s) => [s.id, s.name]));
  const details = lead.details as unknown as EnquiryDetails;
  const wa = `https://wa.me/${lead.phoneE164.replace(/\D/g, "")}`;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://vizamore.com").replace(/\/$/, "");
  const thread = await loadThread({ leadId: lead.id });
  await markThreadRead({ leadId: lead.id }, "STAFF");

  return (
    <>
      <PageHeader
        back={{ href: "/leads", label: "Leads" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="font-data">{lead.ref}</span>
            <LeadStatusPill status={lead.status} />
          </span>
        }
        description={`${SERVICE_LABEL[lead.service]} enquiry: ${lead.summary}`}
        actions={user.perms.has("leads.delete") ? <DeleteLeadButton id={lead.id} ref_={lead.ref} /> : null}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-6">
          <Card title="Enquiry">
            <Dl
              rows={[
                ...detailRows(details),
                ...(lead.package ? [{ k: "Tour package", v: <a className="text-sky-700 underline" href={`${siteUrl}/tours/${lead.package.slug}`} target="_blank" rel="noopener noreferrer">{lead.package.title}</a> }] : []),
                { k: "Sent from", v: <span className="font-data">{lead.source}</span> },
                { k: "Received", v: lead.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" }) },
              ]}
            />
          </Card>

          <section id="messages" className="scroll-mt-24">
            <Card title="Messages and files">
              <StaffConversation scope={{ kind: "lead", id: lead.id }} initial={thread} canSend={user.perms.has("leads.edit")} />
            </Card>
          </section>

          <Card title="Activity">
            {user.perms.has("leads.edit") ? <LeadComposer id={lead.id} hasCustomer={!!lead.customerId} /> : null}
            <ol className="mt-6 space-y-5">
              {lead.events.map((e) => {
                const data = (e.data ?? {}) as Record<string, string | null>;
                let extra = "";
                if (e.type === "STATUS_CHANGED" && data.to) extra = `${STATUS_LABEL[data.from as LeadStatus] ?? data.from} → ${STATUS_LABEL[data.to as LeadStatus] ?? data.to}`;
                if (e.type === "ASSIGNED") extra = data.to ? `to ${names.get(data.to) ?? "a colleague"}` : "unassigned";
                return (
                  <li key={e.id} className="grid grid-cols-[auto_1fr] gap-x-4">
                    <span aria-hidden className={`mt-1.5 size-2.5 rounded-full ${e.type === "CUSTOMER_UPDATE" ? "bg-sky-500" : e.type === "NOTE" ? "bg-warning" : "bg-ink-300"}`} />
                    <div>
                      <p className="text-sm text-ink-600">
                        <span className="font-bold text-deep">{EVENT_TEXT[e.type] ?? e.type}</span>
                        {extra ? ` ${extra}` : ""} · {e.actor?.name ?? "System"} ·{" "}
                        <span className="font-data">{e.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" })}</span>
                      </p>
                      {e.body ? (
                        <p className={`mt-1.5 whitespace-pre-wrap rounded-md px-3.5 py-2.5 ${e.visibleToCustomer ? "bg-sky-50" : "bg-warning-bg/60"}`}>{e.body}</p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card title="Contact">
            <p className="font-data text-2xl font-semibold">{formatPhone(lead.phoneE164)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${lead.phoneE164}`} className="inline-flex h-11 items-center gap-2 rounded-pill bg-sky-600 px-4 font-bold text-snow hover:bg-sky-700">
                <Phone aria-hidden className="size-4" /> Call
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-pill border-2 border-sky-600 px-4 font-bold text-sky-700 hover:bg-sky-50">
                <MessageCircle aria-hidden className="size-4" /> WhatsApp
              </a>
            </div>
            {lead.customer ? (
              <div className="mt-5 border-t border-ink-100 pt-4">
                <p className="text-sm font-bold text-ink-600">Customer account</p>
                <Link href={`/customers/${lead.customer.id}`} className="mt-1 block font-bold text-sky-700 hover:underline">
                  {lead.customer.name}
                </Link>
                <p className="text-ink-700">{lead.customer.email}</p>
                <p className="text-sm text-ink-600">{COUNTRIES.find((c) => c.code === lead.customer!.nationality)?.nationality ?? lead.customer.nationality}</p>
              </div>
            ) : (
              <p className="mt-5 border-t border-ink-100 pt-4 text-sm text-ink-600">No customer account yet. Add their email below and send the tracking link so updates and messages reach them.</p>
            )}
            <div className="mt-5 border-t border-ink-100 pt-4">
              <ContactPanel
                id={lead.id}
                canEdit={user.perms.has("leads.edit")}
                hasAccount={!!lead.customer}
                initial={{ name: lead.contactName ?? "", email: lead.contactEmail ?? "", nationality: lead.contactNationality }}
              />
            </div>
          </Card>

          <Card title="Handling">
            <LeadControls
              id={lead.id}
              status={lead.status}
              assigneeId={lead.assignedTo?.id ?? null}
              assigneeName={lead.assignedTo?.name ?? null}
              team={lead.team?.name ?? null}
              canEdit={user.perms.has("leads.edit")}
              canAssign={user.perms.has("leads.assign")}
              staff={staff.map((s) => ({ id: s.id, name: s.name, team: s.team?.name ?? null }))}
              hasCustomer={!!lead.customerId}
            />
          </Card>
        </div>
      </div>
    </>
  );
}
