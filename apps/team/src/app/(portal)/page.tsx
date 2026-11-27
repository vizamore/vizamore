import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@vizamore/db";
import { SERVICE_LABEL, STATUS_LABEL, LEAD_STATUSES, OPEN_STATUSES, timeAgo, leadScope, type Service } from "@vizamore/core";
import { buttonClass } from "@vizamore/ui";
import { leadWhere, requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Card, LeadStatusPill } from "@/components/bits";
import { CategoryBars, LeadsOverTime } from "@/components/charts";

export const metadata: Metadata = { title: "Overview" };

const DAY = 86_400_000;
const dubaiDay = (d: Date) => new Date(d.getTime() + 4 * 3600_000).toISOString().slice(0, 10);

export default async function Overview() {
  const user = await requirePerm("dashboard.view");
  const scope = leadScope(user.perms);
  const where = await leadWhere(user);
  const hour = Number(new Date(Date.now() + 4 * 3600_000).toISOString().slice(11, 13));
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const hasLeads = scope !== "none";
  const since = new Date(Date.now() - 30 * DAY);
  const todayStart = new Date(`${dubaiDay(new Date())}T00:00:00+04:00`);

  const [queue, newToday, open, unassigned, recent, byService, byStatus] = hasLeads
    ? await Promise.all([
        prisma.lead.findMany({
          where: {
            AND: [
              where,
              { status: { in: ["NEW", "CONTACTED"] } },
              scope === "own" ? {} : { OR: [{ assignedToId: user.id }, { assignedToId: null }, { status: "NEW" }] },
            ],
          },
          orderBy: { createdAt: "asc" },
          take: 8,
          include: { assignedTo: { select: { name: true } } },
        }),
        prisma.lead.count({ where: { AND: [where, { createdAt: { gte: todayStart } }] } }),
        prisma.lead.count({ where: { AND: [where, { status: { in: OPEN_STATUSES } }] } }),
        user.perms.has("leads.assign") ? prisma.lead.count({ where: { AND: [where, { assignedToId: null, status: { in: OPEN_STATUSES } }] } }) : Promise.resolve(null),
        prisma.lead.findMany({ where: { AND: [where, { createdAt: { gte: since } }] }, select: { createdAt: true, firstContactAt: true } }),
        prisma.lead.groupBy({ by: ["service"], where: { AND: [where, { createdAt: { gte: since } }] }, _count: { _all: true } }),
        prisma.lead.groupBy({ by: ["status"], where, _count: { _all: true } }),
      ])
    : [[], 0, 0, null, [], [], []];

  // Leads per day, last 30 days (Dubai calendar days).
  const counts = new Map<string, number>();
  for (const r of recent) counts.set(dubaiDay(r.createdAt), (counts.get(dubaiDay(r.createdAt)) ?? 0) + 1);
  const series = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - (29 - i) * DAY);
    const day = dubaiDay(d);
    return { day, label: new Date(day + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), count: counts.get(day) ?? 0 };
  });

  const responseHours = recent.filter((r) => r.firstContactAt).map((r) => (r.firstContactAt!.getTime() - r.createdAt.getTime()) / 3600_000).sort((a, b) => a - b);
  const median = responseHours.length ? responseHours[Math.floor(responseHours.length / 2)]! : null;

  // Module summaries for roles that don't work leads.
  const [postings, applications, published, samples, people] = await Promise.all([
    user.perms.has("careers.manage") ? prisma.careerPosting.count({ where: { status: "OPEN" } }) : null,
    user.perms.has("careers.manage") ? prisma.jobApplication.count({ where: { status: "NEW" } }) : null,
    user.perms.has("packages.manage") ? prisma.tourPackage.count({ where: { status: "PUBLISHED" } }) : null,
    user.perms.has("packages.manage") ? prisma.tourPackage.count({ where: { isSample: true, status: { not: "ARCHIVED" } } }) : null,
    user.perms.has("people.manage") ? prisma.employee.count({ where: { status: "ACTIVE" } }) : null,
  ]);

  const numbers: { k: string; v: string; href?: string }[] = [];
  if (hasLeads) {
    numbers.push({ k: "New today", v: String(newToday), href: "/leads?status=NEW" });
    numbers.push({ k: "Open leads", v: String(open), href: "/leads" });
    if (unassigned !== null) numbers.push({ k: "Waiting for a consultant", v: String(unassigned), href: "/leads?assigned=none" });
    numbers.push({ k: "Median time to first call, 30 days", v: median === null ? "No data" : median < 1 ? `${Math.round(median * 60)} min` : `${median.toFixed(1)} h` });
  }
  if (applications !== null) numbers.push({ k: "New job applications", v: String(applications), href: "/careers" });
  if (postings !== null) numbers.push({ k: "Open job postings", v: String(postings), href: "/careers" });
  if (published !== null) numbers.push({ k: "Tour packages live", v: String(published), href: "/packages" });
  if (samples) numbers.push({ k: "Sample packages to replace", v: String(samples), href: "/packages?sample=1" });
  if (people !== null) numbers.push({ k: "Active employees", v: String(people), href: "/people" });

  return (
    <>
      <PageHeader
        title={`${greet}, ${user.name.split(" ")[0]}`}
        description={hasLeads ? (scope === "all" ? "Every lead in the company." : scope === "team" ? "Leads for your team." : "Leads assigned to you.") : user.roleName ? `Signed in as ${user.roleName}.` : undefined}
        actions={hasLeads ? <Link href="/leads" className={buttonClass("primary", "md")}>All leads <ArrowRight aria-hidden className="size-4" /></Link> : null}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          {hasLeads ? (
            <Card title="Your queue" actions={<span className="text-sm text-ink-600">Oldest first</span>}>
              {queue.length ? (
                <ul className="divide-y divide-ink-100">
                  {queue.map((l) => (
                    <li key={l.id}>
                      <Link href={`/leads/${l.id}`} className="-mx-2 grid gap-2 rounded-md px-2 py-3 hover:bg-sky-50 sm:grid-cols-[7.5rem_1fr_auto] sm:items-center">
                        <span className="font-data text-sm font-semibold text-ink-700">{l.ref}</span>
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{l.summary}</span>
                          <span className="block text-sm text-ink-600">
                            {SERVICE_LABEL[l.service as Service]} · {timeAgo(l.createdAt)} · {l.assignedTo ? l.assignedTo.name : "Unassigned"}
                          </span>
                        </span>
                        <LeadStatusPill status={l.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center text-ink-600">Nothing waiting. New enquiries land here first.</p>
              )}
            </Card>
          ) : null}

          {hasLeads ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card title="Enquiries by service, 30 days">
                <CategoryBars
                  label="Enquiries by service"
                  data={(Object.keys(SERVICE_LABEL) as Service[]).map((s) => ({ name: SERVICE_LABEL[s], count: byService.find((b) => b.service === s)?._count._all ?? 0 }))}
                />
              </Card>
              <Card title="Pipeline now">
                <CategoryBars label="Leads by status" data={LEAD_STATUSES.map((s) => ({ name: STATUS_LABEL[s], count: byStatus.find((b) => b.status === s)?._count._all ?? 0 }))} />
              </Card>
            </div>
          ) : null}
        </div>

        <div className="grid content-start gap-6">
          {numbers.length ? (
            <Card>
              <ul className="divide-y divide-ink-100">
                {numbers.map((n) => (
                  <li key={n.k}>
                    {n.href ? (
                      <Link href={n.href} className="-mx-2 flex items-baseline justify-between gap-4 rounded-md px-2 py-3 hover:bg-sky-50">
                        <span className="text-ink-700">{n.k}</span>
                        <span className="font-data text-2xl font-semibold">{n.v}</span>
                      </Link>
                    ) : (
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <span className="text-ink-700">{n.k}</span>
                        <span className="font-data text-2xl font-semibold">{n.v}</span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
          {hasLeads ? (
            <Card title="Leads per day, 30 days">
              <LeadsOverTime data={series} />
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
