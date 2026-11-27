import { Hero } from "@/components/home/hero";
import { PopularVisas } from "@/components/home/popular-visas";
import { PackagesSection } from "@/components/home/packages-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { OthersBand } from "@/components/home/others-band";
import { Statement } from "@/components/home/statement";
import { DestinationsStrip } from "@/components/home/destinations-strip";
import { FinalCta } from "@/components/home/final-cta";
import { getPackageCategories, getPublishedPackages } from "@/lib/data";
import { site } from "@/config/site";

export default async function HomePage() {
  const [packages, categories] = await Promise.all([getPublishedPackages(), getPackageCategories()]);
  const cards = packages.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    destinations: p.destinations,
    category: p.category,
    nights: p.nights,
    days: p.days,
    priceFrom: p.priceFrom,
    currency: p.currency,
    heroImage: p.heroImage,
    heroBlur: p.heroBlur,
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: site.name,
    url: site.url,
    description: site.description,
    email: site.email,
    address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <PopularVisas />
      <HowItWorks />
      <Statement />
      <PackagesSection packages={cards} categories={categories} />
      <OthersBand />
      <DestinationsStrip />
      <FinalCta />
    </>
  );
}
