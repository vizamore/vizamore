// Review build stand-in for lib/data.ts: same exports, read from snapshot.json.
import snapshot from "@/demo/snapshot.json";

export type ItineraryDay = { day: number; title: string; detail: string };

const date = (v: unknown) => (v ? new Date(String(v)) : null);

type Snapshot = { packages: Record<string, unknown>[]; postings: Record<string, unknown>[] };
const snap = snapshot as unknown as Snapshot;

type Row = Record<string, unknown>;
const packages: Row[] = snap.packages.map((p) => ({
  ...p,
  publishedAt: date(p.publishedAt),
  createdAt: date(p.createdAt)!,
  updatedAt: date(p.updatedAt)!,
}));
const postings: Row[] = snap.postings.map((p) => ({
  ...p,
  publishedAt: date(p.publishedAt),
  closesAt: date(p.closesAt),
  createdAt: date(p.createdAt)!,
  updatedAt: date(p.updatedAt)!,
}));

// Typed like the Prisma rows the real module returns.
type Pkg = Awaited<ReturnType<typeof import("@/lib/data").getPublishedPackages>>[number];
type Posting = Awaited<ReturnType<typeof import("@/lib/data").getOpenPostings>>[number];

export const getPublishedPackages = async () => packages as unknown as Pkg[];
export const getPackage = async (slug: string) => (packages.find((p) => p.slug === slug) as unknown as Pkg) ?? null;
export async function getPackageCategories() {
  return Array.from(new Set(packages.map((p) => String(p.category)))).sort();
}
export async function getPackagedCountryCodes() {
  return Array.from(new Set(packages.flatMap((p) => p.countryCodes as string[])));
}
export const getOpenPostings = async () => postings as unknown as Posting[];
export const getPosting = async (slug: string) => (postings.find((p) => p.slug === slug) as unknown as Posting) ?? null;
