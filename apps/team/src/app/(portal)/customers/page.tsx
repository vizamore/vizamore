import type { Metadata } from "next";
import Link from "next/link";
import { prisma, type Prisma } from "@vizamore/db";
import { COUNTRIES, formatPhone, timeAgo } from "@vizamore/core";
import { customerWhere, requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Pager } from "@/components/bits";
import { SearchBox } from "@/components/search-box";

export const metadata: Metadata = { title: "Customers" };
const PAGE = 50;
const nat = new Map(COUNTRIES.map((c) => [c.code, c.nationality ?? c.name]));

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  const user = await requirePerm("customers.view");
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 80);
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.CustomerWhereInput = {
    AND: [
      await customerWhere(user),
      q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phoneE164: { contains: q.replace(/\D/g, "") || q } }] } : {},
    ],
  };
  const [total, rows] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE,
      take: PAGE,
      include: { _count: { select: { leads: true } }, leads: { orderBy: { createdAt: "desc" }, take: 1, select: { createdAt: true, summary: true } } },
    }),
  ]);
  const href = (p: number) => `/customers?${new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <PageHeader title="Customers" description="People who created an account to track their enquiries." />
      <SearchBox placeholder="Name, email or phone" initial={q} />
      {rows.length ? (
        <>
          <div className="card overflow-hidden max-md:border-0 max-md:bg-transparent max-md:shadow-none">
            <div className="overflow-x-auto">
              <table className="table-vz table-cards">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Nationality</th>
                    <th>Phone</th>
                    <th>Enquiries</th>
                    <th className="text-right">Last enquiry</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.id}>
                      <td data-label="Name">
                        <Link href={`/customers/${c.id}`} className="font-bold text-sky-700 hover:underline">
                          {c.name}
                        </Link>
                      </td>
                      <td data-label="Email" className="break-all">{c.email}</td>
                      <td data-label="Nationality">{nat.get(c.nationality) ?? c.nationality}</td>
                      <td data-label="Phone" className="whitespace-nowrap font-data">{c.phoneE164 ? formatPhone(c.phoneE164) : "None"}</td>
                      <td data-label="Enquiries" className="font-data">{c._count.leads}</td>
                      <td data-label="Last enquiry" className="text-right text-sm text-ink-600">
                        {c.leads[0] ? <span title={c.leads[0].summary}>{timeAgo(c.leads[0].createdAt)}</span> : "None"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <Pager page={page} pages={Math.max(1, Math.ceil(total / PAGE))} total={total} href={href} />
        </>
      ) : (
        <EmptyState title={q ? "No customers match that search" : "No customers yet"} body={q ? undefined : "Customers appear when someone creates an account after sending an enquiry."} />
      )}
    </>
  );
}
