import type { Metadata } from "next";
import { prisma, type Prisma } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Pager } from "@/components/bits";
import { SearchBox } from "@/components/search-box";

export const metadata: Metadata = { title: "Audit log" };
const PAGE = 100;

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  await requirePerm("audit.view");
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 80);
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.AuditLogWhereInput = q
    ? { OR: [{ summary: { contains: q, mode: "insensitive" } }, { action: { contains: q, mode: "insensitive" } }, { actor: { name: { contains: q, mode: "insensitive" } } }] }
    : {};
  const [total, rows] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { actor: { select: { name: true } } } }),
  ]);
  return (
    <>
      <PageHeader title="Audit log" description="Sign-ins and every change made in the portal, newest first." />
      <SearchBox placeholder="Search by person, action or text" initial={q} />
      {rows.length ? (
        <>
          <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
            <div className="overflow-x-auto">
              <table className="table-vz table-cards">
                <thead>
                  <tr>
                    <th>When (Dubai)</th>
                    <th>Who</th>
                    <th>What</th>
                    <th>Action</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td data-label="When" className="whitespace-nowrap font-data text-sm">{r.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}</td>
                      <td data-label="Who" className="whitespace-nowrap">{r.actor?.name ?? "System"}</td>
                      <td data-label="What">{r.summary}</td>
                      <td data-label="Action" className="whitespace-nowrap font-data text-sm text-ink-600">{r.action}</td>
                      <td data-label="IP" className="whitespace-nowrap font-data text-sm text-ink-600">{r.ip ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pager page={page} pages={Math.max(1, Math.ceil(total / PAGE))} total={total} href={(p) => `/audit?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`} />
        </>
      ) : (
        <EmptyState title="Nothing recorded yet" />
      )}
    </>
  );
}
