"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Heart, X } from "@vizamore/ui/icons";
import { COUNTRIES } from "@vizamore/core";
import { NativeSelect, cn, LiquidPill } from "@vizamore/ui";
import { Chibi } from "@/components/chibi";
import { PackageCard, type PackageCardData } from "@/components/cards/package-card";
import { useSaved } from "@/components/cards/save-button";
import { useLang, useTr } from "@/i18n/client";
import { categoryLabel, countryLabel } from "@/i18n/data";

type Row = PackageCardData & { countryCodes: string[] };
const KNOWN = new Set(COUNTRIES.map((c) => c.code));

/** Filter by type, country and saved; sort by price or length. Filters live in the URL. */
export function TourBrowser({ packages, categories }: { packages: Row[]; categories: string[] }) {
  const router = useRouter();
  const t = useTr();
  const lang = useLang();
  const name = (c: string) => countryLabel(c, lang);
  const pathname = usePathname();
  const params = useSearchParams();
  const saved = useSaved();
  const type = params.get("type") ?? "All";
  const country = params.get("country") ?? "";
  const sort = params.get("sort") ?? "featured";
  const [onlySaved, setOnlySaved] = useState(false);

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (!v || v === "All" || v === "featured") next.delete(k);
    else next.set(k, v);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const countries = useMemo(() => {
    const collator = new Intl.Collator(lang === "ar" ? "ar" : "en");
    return Array.from(new Set(packages.flatMap((p) => p.countryCodes)))
      .filter((c) => KNOWN.has(c))
      .sort((a, b) => collator.compare(countryLabel(a, lang), countryLabel(b, lang)));
  }, [packages, lang]);

  const shown = useMemo(() => {
    let list = packages.filter((p) => (type === "All" || p.category === type) && (!country || p.countryCodes.includes(country)) && (!onlySaved || saved.includes(p.slug)));
    if (sort === "price") list = [...list].sort((a, b) => (a.priceFrom ?? 1e9) - (b.priceFrom ?? 1e9));
    if (sort === "length") list = [...list].sort((a, b) => a.nights - b.nights);
    return list;
  }, [packages, type, country, sort, onlySaved, saved]);

  const n = shown.length;
  const count = lang === "ar" ? `${n} ${n === 1 ? "رحلة" : n === 2 ? "رحلتان" : n <= 10 ? "رحلات" : "رحلة"}` : `${n} ${n === 1 ? "tour" : "tours"}`;

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div role="tablist" aria-label={t("Holiday type", "نوع العطلة")} className="flex flex-wrap gap-1.5">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={type === c}
              onClick={() => setParam("type", c)}
              className={cn(
                "vz-press relative h-11 shrink-0 rounded-pill px-4 text-[0.95rem] font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
                type === c ? "text-snow" : "glass text-ink-700 hover:text-deep",
              )}
            >
              {type === c ? <LiquidPill layoutId="tour-type" tone="dark" /> : null}
              <span className="relative">{categoryLabel(c, lang)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <NativeSelect
            label={t("Country", "الدولة")}
            value={country}
            onChange={(v) => setParam("country", v || null)}
            options={[{ value: "", label: t("All countries", "كل الدول") }, ...countries.map((c) => ({ value: c, label: name(c) }))]}
            className="w-48"
          />
          <NativeSelect
            label={t("Sort by", "الترتيب")}
            value={sort}
            onChange={(v) => setParam("sort", v)}
            options={[
              { value: "featured", label: t("Featured", "المميزة") },
              { value: "price", label: t("Price, low to high", "السعر من الأقل") },
              { value: "length", label: t("Shortest first", "الأقصر أولًا") },
            ]}
            className="w-48"
          />
          <button
            type="button"
            aria-pressed={onlySaved}
            onClick={() => setOnlySaved((s) => !s)}
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-pill px-4 font-bold outline-hidden transition-colors focus-visible:shadow-[var(--focus-ring)]",
              onlySaved ? "bg-coral-100 text-coral-800" : "glass text-ink-700",
            )}
          >
            <Heart aria-hidden className={cn("size-4", onlySaved && "fill-coral-500 text-coral-600")} /> {t("Saved", "المحفوظة")}
            {saved.length ? <span className="font-data">({saved.length})</span> : null}
          </button>
        </div>
      </div>

      {country ? (
        <button type="button" onClick={() => setParam("country", null)} className="mt-4 inline-flex h-10 items-center gap-2 rounded-pill bg-sky-100 px-4 text-sm font-bold text-sky-800">
          {name(country)} <X aria-hidden className="size-4" />
          <span className="sr-only">{t("Clear country filter", "إزالة فلتر الدولة")}</span>
        </button>
      ) : null}

      <p aria-live="polite" className="mt-6 text-ink-600">
        {count}
      </p>

      {shown.length ? (
        <motion.div layout className="mt-6 grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((p) => (
              <motion.div key={p.slug} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                <PackageCard p={p} tileOnPhone />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="glass mt-8 flex flex-col items-center rounded-xl px-6 py-14 text-center">
          <Chibi n="096" width={120} />
          <h3 className="mt-4 text-2xl font-extrabold">{onlySaved ? t("No saved tours yet", "لا رحلات محفوظة بعد") : t("Nothing matches those filters", "لا شيء يطابق هذه الفلاتر")}</h3>
          <p className="mt-2 max-w-md text-ink-600">
            {onlySaved
              ? t("Tap the heart on any tour to keep it here. Saved tours stay in this browser.", "اضغط على القلب في أي رحلة لتحفظها هنا. تبقى الرحلات المحفوظة في هذا المتصفح.")
              : t(
                  "Try another type or country, or tell us where you want to go and we'll plan it from scratch.",
                  "جرّب نوعًا أو دولة أخرى، أو أخبرنا بوجهتك ونخطط لها من البداية.",
                )}
          </p>
        </div>
      )}
    </div>
  );
}
