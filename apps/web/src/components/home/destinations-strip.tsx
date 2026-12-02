"use client";

import Image from "next/image";
import Link from "@/components/site/link";
import { Flag, Reveal, RevealText } from "@vizamore/ui";
import { useLang, useTr } from "@/i18n/client";
import { countryLabel } from "@/i18n/data";
import { blurProps } from "@/lib/blur";

const PLACES = [
  { code: "GE", name: "Georgia", img: "/images/destinations/georgia-hero.jpg", line: "Three hours from Dubai", ar: "على بُعد ثلاث ساعات من دبي" },
  { code: "JP", name: "Japan", img: "/images/destinations/japan-hero.jpg", line: "Temples, trains and spring blossom", ar: "معابد وقطارات وأزهار الربيع" },
  { code: "CH", name: "Switzerland", img: "/images/destinations/switzerland-hero.jpg", line: "Lakes, peaks and mountain railways", ar: "بحيرات وقمم وقطارات جبلية" },
  { code: "TH", name: "Thailand", img: "/images/destinations/thailand-hero.jpg", line: "Islands and street food", ar: "جزر وأكل الشوارع" },
  { code: "GB", name: "United Kingdom", img: "/images/destinations/uk-hero.jpg", line: "London and the countryside", ar: "لندن والريف" },
  { code: "ID", name: "Bali", img: "/images/destinations/bali-hero.jpg", line: "Rice terraces and beaches", ar: "مدرجات الأرز والشواطئ", arName: "بالي" },
  { code: "NO", name: "Norway", img: "/images/destinations/norway-hero.jpg", line: "Fjords and northern lights", ar: "المضايق والشفق القطبي" },
  { code: "AU", name: "Australia", img: "/images/destinations/australia-hero.jpg", line: "Cities, coast and the reef", ar: "مدن وسواحل والشعاب المرجانية" },
];

/** Eight places as a grid: photo above, name and line below, nothing sideways. */
export function DestinationsStrip() {
  const t = useTr();
  const lang = useLang();
  return (
    <section aria-labelledby="places-title" className="section">
      <div className="container-vz">
        <RevealText as="h2" className="h2 max-w-[18ch] lg:max-w-none">
          <span id="places-title">
            <span className="charm text-sky-700">{t("Places", "وجهات")}</span> {t("our travellers keep asking for", "يطلبها مسافرونا دائمًا")}
          </span>
        </RevealText>
        <Reveal effect="rise" stagger={0.05} className="mt-[clamp(1.25rem,3.5svh,2.5rem)] grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {PLACES.map((p) => (
            <Link
              key={p.code}
              href={`/tours?country=${p.code}`}
              className="group flex flex-col overflow-hidden rounded-xl bg-snow shadow-md outline-hidden transition-shadow hover:shadow-lg focus-visible:shadow-[var(--focus-ring)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden lg:aspect-[16/10]">
                <Image src={p.img} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" {...blurProps(p.img)} />
              </div>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="flex items-center gap-2 text-[1.0625rem] font-extrabold leading-tight sm:text-xl">
                  <Flag code={p.code} className="h-3.5 w-5 shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(10,30,43,0.12)]" />
                  {lang === "ar" ? (p.arName ?? countryLabel(p.code, "ar")) : p.name}
                </h3>
                <p className="mt-1 text-sm text-ink-600 sm:text-[0.9375rem]">{lang === "ar" ? p.ar : p.line}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-bold text-sky-700 group-hover:text-sky-800">
                  {t("See holidays", "اعرض العطلات")}
                </span>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
