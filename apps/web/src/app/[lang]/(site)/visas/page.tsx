import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/site/link";
import { POPULAR_VISAS, VISA_DESTINATIONS } from "@vizamore/core";
import { Flag, Reveal, RevealText } from "@vizamore/ui";
import { PageIntro } from "@/components/site/page-intro";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { VisaDirectory } from "@/components/visas/visa-directory";
import { visaText } from "@/i18n/data";
import { langOf, tr } from "@/i18n/lang";
import { blurProps } from "@/lib/blur";

type Props = PageProps<"/[lang]/visas">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langOf(params);
  return {
    title: tr(lang, "Visas", "التأشيرات"),
    description: tr(
      lang,
      "Schengen, US, UK, Canada, Japan, South Korea, Australia and more. Tell us where you're going and we prepare the application with you.",
      "شنغن والولايات المتحدة والمملكة المتحدة وكندا واليابان وكوريا الجنوبية وأستراليا وغيرها. أخبرنا بوجهتك ونجهّز الطلب معك.",
    ),
  };
}

export default async function VisasPage({ params }: Props) {
  const lang = await langOf(params);
  const t = (en: string, ar: string) => tr(lang, en, ar);
  const others = VISA_DESTINATIONS.filter((v) => !v.popular).map((v) => visaText(v, lang));
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/visas", label: t("Visas", "التأشيرات") }]}
        title={
          <>
            <span className="charm text-sky-700">{t("Visas", "تأشيرات")}</span>
            {t(", prepared with you", " نجهّزها معك")}
          </>
        }
        lead={t(
          "Tell us where you're going and why. A consultant checks what your passport needs, builds the document list, fills the forms and books the appointment.",
          "أخبرنا بوجهتك وسبب سفرك. يتحقق المستشار مما يحتاجه جواز سفرك، ويعدّ قائمة المستندات، ويملأ النماذج، ويحجز الموعد.",
        )}
        aside={
          <EnquiryForm
            variant="stack"
            source="visas-page"
            lockService="visa"
            listenToRequests
            heading={<h2 className="mb-2 text-2xl font-extrabold">{t("Get visa info", "اطلب معلومات التأشيرة")}</h2>}
          />
        }
      />

      <section aria-labelledby="popular-title" className="section pt-4">
        <div className="container-vz">
          <RevealText as="h2" className="h2">
            <span id="popular-title">
              {t("Most asked for", "الأكثر طلبًا")}
            </span>
          </RevealText>
          <Reveal effect="rise" stagger={0.06} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_VISAS.map((raw) => {
              const v = visaText(raw, lang);
              return (
                <Link
                  key={v.slug}
                  href={`/visas/${v.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl bg-snow shadow-md outline-hidden transition-shadow hover:shadow-lg focus-visible:shadow-[var(--focus-ring)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={v.image} alt={v.landmark} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" {...blurProps(v.image)} />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="flex items-center gap-2.5 text-[1.4rem] font-extrabold leading-tight">
                      <Flag code={v.countryCode ?? "schengen"} className="h-4 w-6 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(10,30,43,0.12)]" />
                      {v.name}
                    </h3>
                    <p className="mt-1.5 font-data text-[0.9375rem] font-semibold text-ink-700">{v.visaName}</p>
                    <span className="mt-auto pt-4">
                      <span className="inline-flex h-11 items-center rounded-pill bg-deep px-5 font-bold text-snow transition-colors group-hover:bg-ink-800">{t("Read the guide", "اقرأ الدليل")}</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </Reveal>

          <h3 className="mt-16 text-2xl font-extrabold">{t("More visa guides", "أدلة تأشيرات أخرى")}</h3>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {others.map((v) => (
              <li key={v.slug}>
                <Link href={`/visas/${v.slug}`} className="glass inline-flex h-12 items-center gap-2.5 rounded-pill px-4 font-bold text-deep transition-colors hover:bg-white">
                  <Flag code={v.countryCode ?? "schengen"} /> {v.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="all-title" className="section band-tint">
        <div className="container-vz">
          <RevealText as="h2" className="h2 max-w-[18ch]">
            <span id="all-title">
              {t("Going somewhere else?", "مسافر إلى وجهة أخرى؟")}
            </span>
          </RevealText>
          <p className="lead mt-4">
            {t("We handle visas for most countries. Find yours and send us the details.", "نتولى التأشيرات لمعظم الدول. ابحث عن وجهتك وأرسل لنا التفاصيل.")}
          </p>
          <div className="mt-10">
            <VisaDirectory />
          </div>
        </div>
      </section>
    </>
  );
}
