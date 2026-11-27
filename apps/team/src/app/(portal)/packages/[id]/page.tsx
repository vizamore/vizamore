import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { PackageEditor } from "../editor";

export const metadata: Metadata = { title: "Edit tour" };

export default async function EditPackage({ params }: PageProps<"/packages/[id]">) {
  await requirePerm("packages.manage");
  const { id } = await params;
  const p = await prisma.tourPackage.findUnique({ where: { id } });
  if (!p) notFound();
  const cats = await prisma.tourPackage.findMany({ distinct: ["category"], select: { category: true } });
  return (
    <>
      <PageHeader back={{ href: "/packages", label: "Tour packages" }} title={p.title} description={`Last saved ${p.updatedAt.toLocaleString("en-GB", { timeZone: "Asia/Dubai" })}`} />
      <PackageEditor
        id={p.id}
        categories={cats.map((c) => c.category).sort()}
        initial={{
          title: p.title, slug: p.slug, summary: p.summary, body: p.body, destinations: p.destinations, countryCodes: p.countryCodes,
          category: p.category, nights: p.nights, days: p.days, priceFrom: p.priceFrom, priceNote: p.priceNote, heroImage: p.heroImage,
          gallery: p.gallery, inclusions: p.inclusions, exclusions: p.exclusions,
          itinerary: (p.itinerary as { day: number; title: string; detail: string }[]) ?? [],
          featured: p.featured, sortOrder: p.sortOrder, status: p.status, isSample: p.isSample,
        }}
      />
    </>
  );
}
