import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@vizamore/db";
import { LEAD_STATUSES, OPEN_STATUSES, SERVICE_LABEL, STATUS_LABEL, type Service } from "@vizamore/core";
import { buttonClass } from "@vizamore/ui";
import { assignableStaff, leadWhere, requirePerm } from "@/lib/auth";
import { filterWhere, leadsHref, parseLeadFilters } from "@/lib/leads-query";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Pager, Tabs } from "@/components/bits";
import { LeadsFilters } from "./filters";
import { LeadsTable } from "./leads-table";

export const metadata: Metadata = { title: "Leads" };
const PAGE = 50;

export default async function LeadsPage({ searchParams }: PageProps<"/leads">) {
  const user = await requirePerm("leads.view.all", "leads.view.team", "leads.view.own");
  const f = parseLeadFilters(await searchParams);
  const scope = await leadWhere(user);
  const where = { AND: [scope, filterWhere(f, user)] };

  const [total, rows, statusCounts, staff] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (f.page - 1) * PAGE,
      take: PAGE,
      include: { assignedTo: { select: { id: true, name: true } }, customer: { select: { name: true } } },
    }),
    prisma.lead.groupBy({ by: ["status"], where: { AND: [scope, filterWhere(f, user, false)] }, _count: { _all: true } }),
    assignableStaff(user),
  ]);
  const count = (s: string) => statusCounts.find((c) => c.status === s)?._count._all ?? 0;
  const openCount = OPEN_STATUSES.reduce((n, s) => n + count(s), 0);
  const pages = Math.max(1, Math.ceil(total / PAGE));

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every enquiry from the website, newest first."
        actions={
          user.perms.has("leads.export") ? (
            <a href={`/leads/export${leadsHref({}, f).replace("/leads", "")}`} className={buttonClass("secondary", "sm")}>
              <Download aria-hidden className="size-4" /> Export CSV
            </a>
          ) : null
        }
      />
      <Tabs
        current={f.status}
        items={[
          { key: "open", label: "Open", count: openCount, href: leadsHref({ status: "open", page: 1 }, f) },
          ...LEAD_STATUSES.map((s) => ({ key: s, label: STATUS_LABEL[s], count: count(s), href: leadsHref({ status: s, page: 1 }, f) })),
          { key: "all", label: "All", href: leadsHref({ status: "all", page: 1 }, f) },
        ]}
      />
      <LeadsFilters
        initial={{ q: f.q, service: f.service, assigned: f.assigned }}
        services={(Object.keys(SERVICE_LABEL) as Service[]).map((s) => ({ value: s, label: SERVICE_LABEL[s] }))}
        staff={staff.map((s) => ({ value: s.id, label: s.name }))}
        canSeeOthers={user.perms.has("leads.view.all") || user.perms.has("leads.view.team")}
      />
      {rows.length ? (
        <>
          <LeadsTable
            rows={rows.map((r) => ({
              id: r.id,
              ref: r.ref,
              service: r.service,
              summary: r.summary,
              customer: r.customer?.name ?? null,
              dates: r.travelFrom ? `${r.travelFrom}${r.travelTo ? ` → ${r.travelTo}` : ""}` : null,
              phone: r.phoneE164,
              status: r.status,
              assignee: r.assignedTo?.name ?? null,
              createdAt: r.createdAt.toISOString(),
            }))}
            canAssign={user.perms.has("leads.assign")}
            canEdit={user.perms.has("leads.edit")}
            staff={staff.map((s) => ({ id: s.id, name: s.name, team: s.team?.name ?? null }))}
          />
          <Pager page={f.page} pages={pages} total={total} href={(p) => leadsHref({ page: p }, f)} />
        </>
      ) : (
        <EmptyState
          title={f.q || f.service || f.assigned ? "No leads match those filters" : "No leads here yet"}
          body={f.q || f.service || f.assigned ? "Clear a filter or search for something else." : "New enquiries from vizamore.com show up here the moment they're sent."}
          action={f.q || f.service || f.assigned ? <Link href="/leads" className={buttonClass("secondary", "sm")}>Clear filters</Link> : undefined}
        />
      )}
    </>
  );
}
