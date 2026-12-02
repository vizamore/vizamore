// Option lists for the enquiry pickers, built from the shared core data, per language.
import { AIRPORTS, CITIES, COUNTRIES, POPULAR_VISAS } from "@vizamore/core";
import type { ComboOption, SelectSection } from "@vizamore/ui";
import { countryLabel, visaText } from "@/i18n/data";
import { tr, type Lang } from "@/i18n/lang";

const memo = <T,>(build: (lang: Lang) => T) => {
  const cache = new Map<Lang, T>();
  return (lang: Lang): T => {
    if (!cache.has(lang)) cache.set(lang, build(lang));
    return cache.get(lang)!;
  };
};

const collator = (lang: Lang) => new Intl.Collator(lang === "ar" ? "ar" : "en");

const allCountries = memo((lang): SelectSection => {
  const c = collator(lang);
  return {
    id: "all",
    title: tr(lang, "All countries", "كل الدول"),
    options: COUNTRIES.map((x) => ({ value: x.code, label: countryLabel(x.code, lang), flag: x.code, sublabel: lang === "ar" ? x.name : undefined })).sort((a, b) =>
      c.compare(a.label, b.label),
    ),
  };
});

export const visaDestinationSections = memo((lang): SelectSection[] => [
  {
    id: "popular",
    title: tr(lang, "Most popular", "الأكثر طلبًا"),
    options: POPULAR_VISAS.map((v) => ({
      value: v.countryCode ?? "schengen",
      label: visaText(v, lang).name,
      flag: v.countryCode ?? "schengen",
      sublabel: v.countryCode ? undefined : tr(lang, "29 countries, one visa", "29 دولة بتأشيرة واحدة"),
    })),
  },
  allCountries(lang),
]);

export function tourDestinationSections(packaged: string[], lang: Lang): SelectSection[] {
  const sections: SelectSection[] = [];
  const valid = packaged.filter((c) => COUNTRIES.some((x) => x.code === c));
  if (valid.length) {
    const c = collator(lang);
    sections.push({
      id: "packaged",
      title: tr(lang, "We have tours here", "لدينا رحلات هنا"),
      options: valid.map((code) => ({ value: code, label: countryLabel(code, lang), flag: code })).sort((a, b) => c.compare(a.label, b.label)),
    });
  }
  sections.push(allCountries(lang));
  return sections;
}

const INSURANCE_POPULAR = ["schengen", "GB", "US", "TR", "GE", "TH", "JP", "CA", "AU"];
export const insuranceSections = memo((lang): SelectSection[] => [
  {
    id: "popular",
    title: tr(lang, "Most asked for", "الأكثر طلبًا"),
    options: INSURANCE_POPULAR.map((c) => ({ value: c, label: countryLabel(c, lang), flag: c })),
  },
  allCountries(lang),
]);

/** English lists demonyms ("Emirati"); Arabic lists the country, which reads naturally as a nationality there. */
export const nationalitySections = memo((lang): SelectSection[] => {
  const c = collator(lang);
  return [
    {
      id: "nat",
      options: COUNTRIES.filter((x) => x.nationality)
        .map((x) =>
          lang === "ar"
            ? { value: x.code, label: countryLabel(x.code, lang), sublabel: x.nationality!, flag: x.code }
            : { value: x.code, label: x.nationality!, sublabel: x.name, flag: x.code },
        )
        .sort((a, b) => c.compare(a.label, b.label)),
    },
  ];
});

// Airports and cities keep their English names (as on tickets and booking sites);
// the country underneath follows the page language.
export const airportOptions = memo((lang): ComboOption[] =>
  AIRPORTS.map((a) => ({
    id: a.iata,
    label: `${a.city} (${a.iata})`,
    sublabel: `${a.name}${lang === "ar" ? "، " : ", "}${countryLabel(a.country, lang)}`,
    flag: a.country,
  })),
);

export const cityOptions = memo((lang): ComboOption[] =>
  CITIES.map((c) => ({
    id: `${c.city}|${c.country}`,
    label: c.city,
    sublabel: countryLabel(c.country, lang),
    flag: c.country,
  })),
);
