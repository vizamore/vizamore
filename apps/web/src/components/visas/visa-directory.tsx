"use client";

import { useMemo, useState } from "react";
import Link from "@/components/site/link";
import { Search } from "@vizamore/ui/icons";
import { COUNTRIES, VISA_DESTINATIONS } from "@vizamore/core";
import { Flag } from "@vizamore/ui";
import { useEnquiry } from "@/components/enquiry/enquiry-context";
import { useLang, useTr } from "@/i18n/client";
import { countryLabel } from "@/i18n/data";

const PAGE_BY_CODE = new Map(VISA_DESTINATIONS.filter((v) => v.countryCode).map((v) => [v.countryCode!, v.slug]));

/** Every country, searchable (in either language). Countries with a guide link to it; the rest start an enquiry. */
export function VisaDirectory() {
  const { startEnquiry } = useEnquiry();
  const t = useTr();
  const lang = useLang();
  const [q, setQ] = useState("");
  const all = useMemo(() => {
    const collator = new Intl.Collator(lang === "ar" ? "ar" : "en");
    return COUNTRIES.map((c) => ({ code: c.code, name: countryLabel(c.code, lang), en: c.name })).sort((a, b) => collator.compare(a.name, b.name));
  }, [lang]);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((c) => !term || c.name.toLowerCase().includes(term) || c.en.toLowerCase().includes(term));
  }, [q, all]);

  const groups = useMemo(() => {
    const m = new Map<string, typeof list>();
    for (const c of list) {
      const k = c.name[0]!.toUpperCase();
      m.set(k, [...(m.get(k) ?? []), c]);
    }
    return Array.from(m.entries());
  }, [list]);

  const count = list.length;
  return (
    <div>
      <label className="relative block max-w-xl">
        <span className="sr-only">{t("Search countries", "ابحث عن دولة")}</span>
        <Search aria-hidden className="pointer-events-none absolute start-5 top-1/2 size-5 -translate-y-1/2 text-ink-500" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Search a country", "ابحث عن دولة")}
          className="glass glass-strong h-14 w-full rounded-pill ps-13 pe-5 text-lg outline-hidden placeholder:text-ink-500 focus:shadow-[0_0_0_2px_var(--color-sky-500)] [&::-webkit-search-cancel-button]:hidden"
          style={{ paddingInlineStart: "3.25rem" }}
        />
      </label>
      <p aria-live="polite" className="mt-3 text-sm text-ink-600">
        {lang === "ar" ? `${count} ${count === 1 ? "دولة" : count === 2 ? "دولتان" : count <= 10 ? "دول" : "دولة"}` : `${count} ${count === 1 ? "country" : "countries"}`}
      </p>

      <div className="mt-8 space-y-10">
        {groups.map(([letter, items]) => (
          <section key={letter} aria-label={letter}>
            <h3 className="font-data text-xl font-semibold text-sky-700">{letter}</h3>
            <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((c) => {
                const slug = PAGE_BY_CODE.get(c.code);
                return (
                  <li key={c.code} className="flex min-h-14 items-center justify-between gap-3 border-b border-ink-200 py-2">
                    <span className="flex min-w-0 items-center gap-3">
                      <Flag code={c.code} />
                      {slug ? (
                        <Link href={`/visas/${slug}`} className="truncate font-bold text-deep hover:text-sky-700">
                          {c.name}
                        </Link>
                      ) : (
                        <span className="truncate font-semibold">{c.name}</span>
                      )}
                    </span>
                    {slug ? (
                      <Link href={`/visas/${slug}`} className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-sky-700 hover:text-sky-800">
                        {t("Guide", "الدليل")}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEnquiry("visa", { destination: c.code })}
                        className="inline-flex h-10 shrink-0 items-center rounded-pill px-3 text-sm font-bold text-sky-700 hover:bg-sky-50"
                      >
                        {t("Ask us", "اسألنا")}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
