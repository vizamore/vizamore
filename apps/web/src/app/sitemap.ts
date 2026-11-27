import type { MetadataRoute } from "next";
import { VISA_DESTINATIONS } from "@vizamore/core";
import { getOpenPostings, getPublishedPackages } from "@/lib/data";
import { site } from "@/config/site";

// Tours and job postings change between deploys; rebuild the list hourly.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const statics = ["", "/visas", "/tours", "/flights", "/hotels", "/insurance", "/about", "/careers", "/contact", "/privacy", "/terms", "/cookies"];
  const [packages, postings] = await Promise.all([getPublishedPackages(), getOpenPostings()]);
  return [
    ...statics.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...VISA_DESTINATIONS.map((v) => ({ url: `${base}/visas/${v.slug}`, changeFrequency: "monthly" as const, priority: v.popular ? 0.8 : 0.6 })),
    ...packages.map((p) => ({ url: `${base}/tours/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
    ...postings.map((p) => ({ url: `${base}/careers/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ];
}
