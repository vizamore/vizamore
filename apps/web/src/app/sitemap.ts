import type { MetadataRoute } from "next";
import { VISA_DESTINATIONS } from "@vizamore/core";
import { getOpenPostings, getPublishedPackages } from "@/lib/data";
import { site } from "@/config/site";

// Tours and job postings change between deploys; rebuild the list hourly.
export const revalidate = 3600;

/** Every page in English (bare URL) and Arabic (/ar), each pointing at the other. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const statics = ["", "/visas", "/tours", "/flights", "/hotels", "/insurance", "/about", "/careers", "/contact", "/privacy", "/terms", "/cookies"];
  const [packages, postings] = await Promise.all([getPublishedPackages(), getOpenPostings()]);
  type Entry = { path: string; priority: number; changeFrequency?: "weekly" | "monthly"; lastModified?: Date };
  const pages: Entry[] = [
    ...statics.map((p) => ({ path: p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...VISA_DESTINATIONS.map((v) => ({ path: `/visas/${v.slug}`, changeFrequency: "monthly" as const, priority: v.popular ? 0.8 : 0.6 })),
    ...packages.map((p) => ({ path: `/tours/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
    ...postings.map((p) => ({ path: `/careers/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ];
  const en = (p: string) => `${base}${p}`;
  const ar = (p: string) => `${base}/ar${p}`;
  return pages.flatMap(({ path, ...rest }) => {
    const alternates = { languages: { en: en(path), ar: ar(path) } };
    return [
      { url: en(path), alternates, ...rest },
      { url: ar(path), alternates, ...rest, priority: Math.max(0.3, rest.priority - 0.1) },
    ];
  });
}
