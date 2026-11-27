// Option lists for the enquiry pickers, built from the shared core data.
import { AIRPORTS, CITIES, COUNTRIES, POPULAR_VISAS } from "@vizamore/core";
import type { ComboOption, SelectSection } from "@vizamore/ui";

const countryName = new Map(COUNTRIES.map((c) => [c.code, c.name]));

const allCountries: SelectSection = {
  id: "all",
  title: "All countries",
  options: COUNTRIES.map((c) => ({ value: c.code, label: c.name, flag: c.code })),
};

export const visaDestinationSections: SelectSection[] = [
  {
    id: "popular",
    title: "Most popular",
    options: POPULAR_VISAS.map((v) => ({
      value: v.countryCode ?? "schengen",
      label: v.name,
      flag: v.countryCode ?? "schengen",
      sublabel: v.countryCode ? undefined : "29 countries, one visa",
    })),
  },
  allCountries,
];

export function tourDestinationSections(packaged: string[]): SelectSection[] {
  const sections: SelectSection[] = [];
  if (packaged.length) {
    sections.push({
      id: "packaged",
      title: "We have tours here",
      options: packaged
        .filter((c) => countryName.has(c))
        .map((c) => ({ value: c, label: countryName.get(c)!, flag: c }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    });
  }
  sections.push(allCountries);
  return sections;
}

const INSURANCE_POPULAR = ["schengen", "GB", "US", "TR", "GE", "TH", "JP", "CA", "AU"];
export const insuranceSections: SelectSection[] = [
  {
    id: "popular",
    title: "Most asked for",
    options: INSURANCE_POPULAR.map((c) => ({
      value: c,
      label: c === "schengen" ? "Schengen Area" : countryName.get(c)!,
      flag: c,
    })),
  },
  allCountries,
];

export const nationalitySections: SelectSection[] = [
  {
    id: "nat",
    options: COUNTRIES.filter((c) => c.nationality)
      .map((c) => ({ value: c.code, label: c.nationality!, sublabel: c.name, flag: c.code }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  },
];

export const airportOptions: ComboOption[] = AIRPORTS.map((a) => ({
  id: a.iata,
  label: `${a.city} (${a.iata})`,
  sublabel: `${a.name}, ${countryName.get(a.country) ?? a.country}`,
  flag: a.country,
}));

export const cityOptions: ComboOption[] = CITIES.map((c) => ({
  id: `${c.city}|${c.country}`,
  label: c.city,
  sublabel: countryName.get(c.country),
  flag: c.country,
}));
