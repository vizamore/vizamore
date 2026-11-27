import "server-only";
import { cache } from "react";
import { prisma } from "@vizamore/db";

export type ItineraryDay = { day: number; title: string; detail: string };

export const getPublishedPackages = cache(async () =>
  prisma.tourPackage.findMany({
    where: { status: "PUBLISHED" },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  }),
);

export const getPackage = cache(async (slug: string) =>
  prisma.tourPackage.findFirst({ where: { slug, status: "PUBLISHED" } }),
);

export async function getPackageCategories() {
  const rows = await getPublishedPackages();
  return Array.from(new Set(rows.map((p) => p.category))).sort();
}

/** Countries that have at least one published package, for the tour picker. */
export async function getPackagedCountryCodes() {
  const rows = await getPublishedPackages();
  return Array.from(new Set(rows.flatMap((p) => p.countryCodes)));
}

export const getOpenPostings = cache(async () =>
  prisma.careerPosting.findMany({
    where: { status: "OPEN", OR: [{ closesAt: null }, { closesAt: { gt: new Date() } }] },
    include: { department: true },
    orderBy: { publishedAt: "desc" },
  }),
);

export const getPosting = cache(async (slug: string) =>
  prisma.careerPosting.findFirst({
    where: { slug, status: "OPEN" },
    include: { department: true },
  }),
);
