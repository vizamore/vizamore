import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/site/page-intro";
import { TourBrowser } from "@/components/tours/tour-browser";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { getPackageCategories, getPublishedPackages } from "@/lib/data";
import { ToursGridSkeleton } from "@/components/skeletons";
import { langOf, tr } from "@/i18n/lang";

type Props = PageProps<"/[lang]/tours">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Tours and holidays", "الرحلات والعطلات"),
    description: tr(
      lang,
      "Holiday packages from Dubai with flights, hotels, transfers, tours and visa support, planned by one consultant.",
      "باقات عطلات من دبي تشمل الطيران والفنادق والتنقلات والجولات والمساعدة في التأشيرة، يخططها مستشار واحد.",
    ),
  };
}

export default async function ToursPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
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
        crumbs={[{ href: "/tours", label: t("Tours", "الرحلات") }]}
        title={
          <>
            <span className="charm text-sky-700">{t("Tours", "رحلات")}</span> {t("and holidays", "وعطلات")}
          </>
        }
        lead={t(
          "Every trip here can be changed: different dates, a longer stay, another city. Pick one to start from, or tell us what you have in mind.",
          "كل رحلة هنا قابلة للتعديل: تواريخ مختلفة، أو إقامة أطول، أو مدينة أخرى. اختر واحدة لتبدأ منها، أو أخبرنا بما تفكر فيه.",
        )}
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
              {t("Don't see your trip?", "لم تجد رحلتك؟")}
            </h2>
            <p className="lead mt-4">
              {t("Pick the countries and the dates. A consultant builds the itinerary around you.", "اختر الدول والتواريخ، ويبني المستشار برنامج الرحلة حولك.")}
            </p>
          </div>
          <EnquiryForm variant="stack" source="tours-custom" lockService="tour" listenToRequests />
        </div>
      </section>
    </>
  );
}
