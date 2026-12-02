import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Check, Minus } from "@vizamore/ui/icons";
import { Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { PackageCard } from "@/components/cards/package-card";
import { StickyTourCta } from "@/components/tours/sticky-cta";
import { getPackage, getPublishedPackages, type ItineraryDay } from "@/lib/data";
import { categoryLabel, formatAEDL, nightsLabel } from "@/i18n/data";
import { langOf, tr } from "@/i18n/lang";
import { blurProps } from "@/lib/blur";

type Props = PageProps<"/[lang]/tours/[slug]">;

export const generateStaticParams = process.env.NEXT_PUBLIC_DEMO === "1"
  ? async () => (await getPublishedPackages()).map((p) => ({ slug: p.slug }))
  : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPackage((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.summary, openGraph: { images: [p.heroImage] } };
}

export default async function TourPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  // Tour text is written in the portal in English; on Arabic pages it is marked so.
  const en = lang === "ar" ? ({ lang: "en" } as const) : {};
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) notFound();
  const itinerary = (Array.isArray(p.itinerary) ? p.itinerary : []) as ItineraryDay[];
  const all = await getPublishedPackages();
  const related = all.filter((x) => x.slug !== p.slug && (x.category === p.category || x.countryCodes.some((c) => p.countryCodes.includes(c)))).slice(0, 3);
  const images = [p.heroImage, ...p.gallery].slice(0, 3);
  const blur = (src: string) => (src === p.heroImage && p.heroBlur ? { placeholder: "blur" as const, blurDataURL: p.heroBlur } : blurProps(src));
  const length = lang === "ar" ? `${nightsLabel(p.nights, "ar")}، ${p.days} أيام` : `${p.nights} nights, ${p.days} days`;

  return (
    <>
      <PageIntro
        crumbs={[
          { href: "/tours", label: t("Tours", "الرحلات") },
          { href: `/tours/${p.slug}`, label: p.title },
        ]}
        title={<span {...en}>{p.title}</span>}
        lead={<span {...en}>{p.summary}</span>}
      >
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={t("Trip details", "تفاصيل الرحلة")}>
          {[...p.destinations.map((d) => ({ text: d, en: true })), { text: length, en: false }, { text: categoryLabel(p.category, lang), en: false }].map((x) => (
            <li key={x.text} {...(x.en ? en : {})} className="glass inline-flex h-10 items-center rounded-pill px-4 font-data text-[0.95rem] font-semibold text-deep">
              {x.text}
            </li>
          ))}
        </ul>
      </PageIntro>

      <section className="container-vz">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr] sm:grid-rows-2">
          {images.map((src, i) => (
            <Reveal key={src} effect="clip-up" delay={i * 0.08} className={i === 0 ? "relative aspect-[16/11] overflow-hidden rounded-xl sm:row-span-2 sm:aspect-auto sm:min-h-[520px]" : "relative hidden overflow-hidden rounded-xl sm:block"}>
              <Image src={src} alt="" fill priority={i === 0} sizes={i === 0 ? "(min-width: 640px) 66vw, 100vw" : "33vw"} className="object-cover" {...blur(src)} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-vz grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          <div>
            {p.body ? (
              <div {...en} className="prose-vz text-lg">
                <ReactMarkdown>{p.body}</ReactMarkdown>
              </div>
            ) : null}

            {itinerary.length ? (
              <section aria-labelledby="days-title" className="mt-14">
                <RevealText as="h2" className="h2">
                  <span id="days-title">{t("Day by day", "يومًا بيوم")}</span>
                </RevealText>
                <ol className="relative mt-8 space-y-7 before:absolute before:bottom-3 before:start-[21px] before:top-3 before:border-s-[2.5px] before:border-dotted before:border-sky-300">
                  {itinerary.map((d) => (
                    <li key={d.day} className="relative ps-16">
                      <span className="absolute start-0 top-0 grid size-11 place-items-center rounded-full bg-deep font-data text-sm font-semibold text-snow">{d.day}</span>
                      <h3 {...en} className="pt-1.5 text-xl font-extrabold">
                        {d.title}
                      </h3>
                      <p {...en} className="mt-1.5 text-ink-600">
                        {d.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            <section aria-labelledby="incl-title" className="mt-14 grid gap-8 sm:grid-cols-2">
              <div>
                <h2 id="incl-title" className="text-2xl font-extrabold">
                  {t("Included", "يشمل")}
                </h2>
                <ul {...en} className="mt-4 space-y-2.5">
                  {p.inclusions.map((x) => (
                    <li key={x} className="flex gap-3">
                      <Check aria-hidden className="mt-1 size-5 shrink-0 text-success" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-2xl font-extrabold">{t("Not included", "لا يشمل")}</h2>
                <ul {...en} className="mt-4 space-y-2.5">
                  {p.exclusions.map((x) => (
                    <li key={x} className="flex gap-3 text-ink-700">
                      <Minus aria-hidden className="mt-1 size-5 shrink-0 text-ink-500" />
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <aside id="book" className="lg:sticky lg:top-28 lg:self-start">
            <div className="mb-4 flex items-baseline justify-between gap-3 px-1">
              {p.priceFrom ? (
                <p>
                  <span className="text-ink-600">{t("From ", "من ")}</span>
                  <span className="font-data text-3xl font-semibold">{formatAEDL(p.priceFrom, lang)}</span>
                </p>
              ) : (
                <p className="text-xl font-bold">{t("Ask for a quote", "اطلب عرض سعر")}</p>
              )}
              {p.priceNote ? (
                <p {...en} className="max-w-[22ch] text-end text-sm text-ink-600">
                  {p.priceNote}
                </p>
              ) : null}
            </div>
            <EnquiryForm
              key={p.slug}
              variant="stack"
              source={`tour-${p.slug}`}
              lockService="tour"
              packageSlug={p.slug}
              listenToRequests
              prefill={{ destinations: p.countryCodes }}
              heading={<h2 className="mb-2 text-2xl font-extrabold">{t("Ask about this trip", "اسأل عن هذه الرحلة")}</h2>}
            />
          </aside>
        </div>
      </section>

      {related.length ? (
        <section aria-labelledby="more-title" className="section band-tint">
          <div className="container-vz">
            <h2 id="more-title" className="h2">
              {t("You might also like", "قد يعجبك أيضًا")}
            </h2>
            <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <PackageCard key={r.slug} p={r} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <StickyTourCta />
    </>
  );
}
