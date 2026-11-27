import type { Metadata } from "next";
import { prisma } from "@vizamore/db";
import { requirePerm } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { PackageEditor } from "../editor";

export const metadata: Metadata = { title: "New tour" };

export default async function NewPackage() {
  await requirePerm("packages.manage");
  const cats = await prisma.tourPackage.findMany({ distinct: ["category"], select: { category: true } });
  return (
    <>
      <PageHeader back={{ href: "/packages", label: "Tour packages" }} title="New tour" description="Saved as a draft until you publish it." />
      <PackageEditor
        id={null}
        categories={cats.map((c) => c.category).sort()}
        initial={{
          title: "", slug: "", summary: "", body: "", destinations: [], countryCodes: [], category: "", nights: 4, days: 5,
          priceFrom: null, priceNote: "Per person, twin sharing, from Dubai.", heroImage: "", gallery: [], inclusions: [], exclusions: [],
          itinerary: [], featured: false, sortOrder: 100, status: "DRAFT", isSample: false,
        }}
      />
    </>
  );
}
