import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/site/page-intro";
import { TourBrowser } from "@/components/tours/tour-browser";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { getPackageCategories, getPublishedPackages } from "@/lib/data";
import { ToursGridSkeleton } from "@/components/skeletons";

export const metadata: Metadata = {
  title: "Tours and holidays",
  description: "Holiday packages from Dubai with flights, hotels, transfers, tours and visa support, planned by one consultant.",
};

export default async function ToursPage() {
  const [packages, categories] = await Promise.all([getPublishedPackages(), getPackageCategories()]);
  const rows = packages.map((p) => ({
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
    countryCodes: p.countryCodes,
  }));
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/tours", label: "Tours" }]}
        title="Tours and holidays"
        lead="Every trip here can be changed: different dates, a longer stay, another city. Pick one to start from, or tell us what you have in mind."
      />
      <section className="container-vz pb-20">
        <Suspense fallback={<ToursGridSkeleton />}>
          <TourBrowser packages={rows} categories={categories} />
        </Suspense>
      </section>
      <section aria-labelledby="custom-title" className="section band-tint">
        <div className="container-vz grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 id="custom-title" className="h2 max-w-[16ch]">
              Don&apos;t see your trip?
            </h2>
            <p className="lead mt-4">Pick the countries and the dates. A consultant builds the itinerary around you.</p>
          </div>
          <EnquiryForm variant="stack" source="tours-custom" lockService="tour" listenToRequests />
        </div>
      </section>
    </>
  );
}
