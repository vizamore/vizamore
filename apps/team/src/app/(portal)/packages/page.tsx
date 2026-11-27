import type { Metadata } from "next";
import Link from "next/link";
import { Plus, TriangleAlert } from "lucide-react";
import { prisma, type Prisma } from "@vizamore/db";
import { formatAED } from "@vizamore/core";
import { BoardStatus, buttonClass } from "@vizamore/ui";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState, Tabs } from "@/components/bits";
import { SearchBox } from "@/components/search-box";

export const metadata: Metadata = { title: "Tour packages" };

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default async function PackagesPage({ searchParams }: PageProps<"/packages">) {
  await requirePerm("packages.manage");
  const sp = await searchParams;
  const status = String(sp.status ?? "all");
  const q = String(sp.q ?? "").slice(0, 80);
  const sample = sp.sample === "1";
  const where: Prisma.TourPackageWhereInput = {
    AND: [
      status === "all" ? { status: { not: "ARCHIVED" } } : { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" },
      sample ? { isSample: true } : {},
      q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { destinations: { has: q } }, { category: { contains: q, mode: "insensitive" } }] } : {},
    ],
  };
  const [rows, counts, samples] = await Promise.all([
    prisma.tourPackage.findMany({ where, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }], include: { _count: { select: { leads: true } } } }),
    prisma.tourPackage.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.tourPackage.count({ where: { isSample: true, status: { not: "ARCHIVED" } } }),
  ]);
  const c = (s: string) => counts.find((x) => x.status === s)?._count._all ?? 0;

  return (
    <>
      <PageHeader
        title="Tour packages"
        description="What appears on vizamore.com/tours. Published tours are live straight away."
        actions={
          <Link href="/packages/new" className={buttonClass("primary", "md")}>
            <Plus aria-hidden className="size-4" /> New tour
          </Link>
        }
      />
      {samples ? (
        <div role="status" className="mb-5 flex flex-wrap items-center gap-3 rounded-lg bg-warning-bg px-4 py-3 text-warning">
          <TriangleAlert aria-hidden className="size-5 shrink-0" />
          <p className="flex-1 font-semibold">
            {samples} sample {samples === 1 ? "tour has" : "tours have"} example prices and itineraries. Replace or archive them before launch.
          </p>
          <Link href="/packages?sample=1" className="font-bold underline">
            Show samples
          </Link>
        </div>
      ) : null}
      <Tabs
        current={sample ? "sample" : status}
        items={[
          { key: "all", label: "Active", count: c("DRAFT") + c("PUBLISHED"), href: "/packages" },
          { key: "PUBLISHED", label: "Published", count: c("PUBLISHED"), href: "/packages?status=PUBLISHED" },
          { key: "DRAFT", label: "Drafts", count: c("DRAFT"), href: "/packages?status=DRAFT" },
          { key: "ARCHIVED", label: "Archived", count: c("ARCHIVED"), href: "/packages?status=ARCHIVED" },
          ...(samples ? [{ key: "sample", label: "Samples", count: samples, href: "/packages?sample=1" }] : []),
        ]}
      />
      <SearchBox placeholder="Title, destination or type" initial={q} />
      {rows.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/packages/${p.id}`} className="card group block overflow-hidden transition-shadow hover:shadow-md">
                <div className="relative aspect-[16/10] bg-sky-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${site()}${p.heroImage}`} alt="" loading="lazy" className="size-full object-cover" />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <BoardStatus label={p.status === "PUBLISHED" ? "Live" : p.status === "DRAFT" ? "Draft" : "Archived"} tone={p.status === "PUBLISHED" ? "success" : p.status === "DRAFT" ? "neutral" : "muted"} />
                    {p.isSample ? <BoardStatus label="Sample" tone="attention" /> : null}
                    {p.featured ? <BoardStatus label="Featured" tone="info" /> : null}
                  </div>
                </div>
                <div className="p-4">
                  <p className="font-data text-sm font-semibold uppercase tracking-[0.05em] text-ink-600">
                    {p.destinations.join(" · ")} · {p.nights} nights
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold group-hover:text-sky-700">{p.title}</h2>
                  <p className="mt-1 flex justify-between text-sm text-ink-600">
                    <span>{p.priceFrom ? `From ${formatAED(p.priceFrom)}` : "Price on request"}</span>
                    <span>
                      {p._count.leads} {p._count.leads === 1 ? "enquiry" : "enquiries"}
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No tours here" body="Create a tour and publish it when it's ready." action={<Link href="/packages/new" className={buttonClass("primary", "sm")}>New tour</Link>} />
      )}
    </>
  );
}
