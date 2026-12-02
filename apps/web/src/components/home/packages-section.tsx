"use client";

import { useState } from "react";
import Link from "@/components/site/link";
import { AnimatePresence, motion } from "motion/react";
import { RevealText, buttonClass, cn, LiquidPill } from "@vizamore/ui";
import { PackageCard, type PackageCardData } from "@/components/cards/package-card";
import { useLang, useTr } from "@/i18n/client";
import { categoryLabel } from "@/i18n/data";

export function PackagesSection({ packages, categories }: { packages: PackageCardData[]; categories: string[] }) {
  const t = useTr();
  const lang = useLang();
  const [cat, setCat] = useState("All");
  const tabs = ["All", ...categories];
  const shown = (cat === "All" ? packages : packages.filter((p) => p.category === cat)).slice(0, 3);
  const seeAll = cat === "All" ? t("See all tours", "اعرض كل الرحلات") : t(`See all ${cat.toLowerCase()}`, `اعرض كل رحلات ${categoryLabel(cat, "ar")}`);
  const href = cat === "All" ? "/tours" : `/tours?type=${encodeURIComponent(cat)}`;

  return (
    <section aria-labelledby="tours-title" className="section band-tint relative">
      <div className="container-vz">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div>
            <RevealText as="h2" className="h2 max-w-[18ch] lg:max-w-none">
              <span id="tours-title">
                <span className="charm text-sky-700">{t("Holidays", "عطلات")}</span> {t("we plan end to end", "نخططها من البداية إلى النهاية")}
              </span>
            </RevealText>
            <p className="lead mt-3 lg:max-w-[64ch]">
              {t(
                "Once the visa is sorted, we can book the rest: flights, hotels, transfers and tours, with the same consultant.",
                "بعد إنجاز التأشيرة، نحجز لك الباقي: الطيران والفنادق والتنقلات والجولات، مع المستشار نفسه.",
              )}
            </p>
          </div>
          <Link href={href} className="link hidden shrink-0 text-lg font-bold lg:inline">
            {seeAll}
          </Link>
        </div>

        <div className="mt-[clamp(1rem,3svh,1.75rem)]">
          <div role="tablist" aria-label={t("Holiday type", "نوع العطلة")} className="flex flex-wrap gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={cat === tab}
                onClick={() => setCat(tab)}
                className={cn(
                  "vz-press relative h-11 shrink-0 rounded-pill px-4 text-[0.95rem] font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
                  cat === tab ? "text-snow" : "bg-white/70 text-ink-700 hover:bg-white hover:text-deep",
                )}
              >
                {cat === tab ? <LiquidPill layoutId="pkg-tab" tone="dark" /> : null}
                <span className="relative">{categoryLabel(tab, lang)}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-[clamp(1.25rem,3.5svh,2.5rem)] grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 [&>*:nth-child(3)]:max-lg:hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p, i) => (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              >
                <PackageCard p={p} tileOnPhone />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-[clamp(1.25rem,4svh,3rem)] flex justify-center lg:hidden">
          <Link href={href} className={buttonClass("secondary", "lg")}>
            {seeAll}
          </Link>
        </div>
      </div>
    </section>
  );
}
