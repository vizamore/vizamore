// Visa destinations with their own page on vizamore.com.
//
// Adapted from the SGT Tourism country data. Processing and validity are the
// usual ranges published by each embassy or visa centre; they change, so every
// page says we confirm the timeline for the traveller's own passport.

export type VisaRegion = "schengen" | "north-america" | "uk" | "asia" | "oceania" | "gulf" | "russia";
export type VisaPurpose = "tourist" | "business";

export type VisaDestination = {
  slug: string;
  name: string;
  /** ISO2 for single countries; null for the Schengen Area */
  countryCode: string | null;
  region: VisaRegion;
  /** 1-based order in the "Popular" group, if popular */
  popular?: number;
  visaName: string;
  processing: string;
  validity: string;
  entry: string;
  /** What the photo shows, used for alt text */
  landmark: string;
  image: string;
  imageTall: string;
  purposes: VisaPurpose[];
};

const sgt = (slug: string) => ({
  image: `/images/visas/visa-${slug}.jpg`,
  imageTall: `/images/visas/visa-${slug}-tall.jpg`,
});

const SCHENGEN_C = {
  region: "schengen" as const,
  visaName: "Schengen short-stay (type C) visa",
  processing: "10 to 15 working days",
  validity: "Up to 90 days in any 180-day period",
  entry: "Single or multiple entry",
  purposes: ["tourist", "business"] as VisaPurpose[],
};

export const VISA_DESTINATIONS: readonly VisaDestination[] = [
  { slug: "schengen", name: "Schengen Area", countryCode: null, popular: 1, landmark: "Alpine lake town in the Schengen Area", ...SCHENGEN_C, ...sgt("schengen") },
  {
    slug: "united-states", name: "United States", countryCode: "US", region: "north-america", popular: 2,
    visaName: "B1/B2 visitor visa", processing: "Depends on interview appointment availability",
    validity: "Often issued for several years", entry: "Multiple entry",
    landmark: "New York skyline", purposes: ["tourist", "business"], ...sgt("usa"),
  },
  {
    slug: "united-kingdom", name: "United Kingdom", countryCode: "GB", region: "uk", popular: 3,
    visaName: "Standard Visitor visa", processing: "3 to 6 weeks",
    validity: "6 months, 2, 5 or 10 years", entry: "Multiple entry",
    landmark: "Westminster and Big Ben, London", purposes: ["tourist", "business"], ...sgt("uk"),
  },
  {
    slug: "canada", name: "Canada", countryCode: "CA", region: "north-america", popular: 4,
    visaName: "Temporary Resident Visa (visitor)", processing: "2 to 4 weeks after biometrics",
    validity: "Up to 10 years or passport expiry", entry: "Single or multiple entry",
    landmark: "Canadian Rockies", purposes: ["tourist", "business"], ...sgt("canada"),
  },
  {
    slug: "japan", name: "Japan", countryCode: "JP", region: "asia", popular: 5,
    visaName: "Temporary visitor visa", processing: "5 to 10 working days",
    validity: "Up to 90 days per stay", entry: "Single or multiple entry",
    landmark: "Street in Kyoto, Japan", purposes: ["tourist", "business"],
    image: "/images/destinations/japan-1.jpg", imageTall: "/images/destinations/japan-hero.jpg",
  },
  {
    slug: "south-korea", name: "South Korea", countryCode: "KR", region: "asia", popular: 6,
    visaName: "Short-term visit (C-3) visa or K-ETA", processing: "5 to 10 working days",
    validity: "Up to 90 days per stay", entry: "Single or multiple entry",
    landmark: "Palace gate in Seoul", purposes: ["tourist", "business"],
    image: "/images/destinations/south-korea-1.jpg", imageTall: "/images/destinations/south-korea-hero.jpg",
  },
  {
    slug: "australia", name: "Australia", countryCode: "AU", region: "oceania", popular: 7,
    visaName: "Visitor visa (subclass 600)", processing: "1 to 4 weeks",
    validity: "Up to 12 months", entry: "Multiple entry",
    landmark: "Sydney Opera House", purposes: ["tourist", "business"], ...sgt("australia"),
  },

  { slug: "france", name: "France", countryCode: "FR", landmark: "Eiffel Tower, Paris", ...SCHENGEN_C, ...sgt("france") },
  { slug: "italy", name: "Italy", countryCode: "IT", landmark: "Canals of Venice", ...SCHENGEN_C, ...sgt("italy") },
  { slug: "spain", name: "Spain", countryCode: "ES", landmark: "Sagrada Família, Barcelona", ...SCHENGEN_C, ...sgt("spain") },
  { slug: "germany", name: "Germany", countryCode: "DE", landmark: "Brandenburg Gate, Berlin", ...SCHENGEN_C, ...sgt("germany") },
  { slug: "netherlands", name: "Netherlands", countryCode: "NL", landmark: "Amsterdam canal houses", ...SCHENGEN_C, ...sgt("netherlands") },
  { slug: "switzerland", name: "Switzerland", countryCode: "CH", landmark: "The Matterhorn", ...SCHENGEN_C, ...sgt("switzerland") },
  { slug: "greece", name: "Greece", countryCode: "GR", landmark: "Santorini caldera", ...SCHENGEN_C, ...sgt("greece") },
  { slug: "austria", name: "Austria", countryCode: "AT", landmark: "Vienna palace", ...SCHENGEN_C, ...sgt("austria") },
  { slug: "portugal", name: "Portugal", countryCode: "PT", landmark: "Belém Tower, Lisbon", ...SCHENGEN_C, ...sgt("portugal") },
  { slug: "sweden", name: "Sweden", countryCode: "SE", landmark: "Gamla Stan, Stockholm", ...SCHENGEN_C, ...sgt("sweden") },
  { slug: "norway", name: "Norway", countryCode: "NO", landmark: "Norwegian fjord", ...SCHENGEN_C, ...sgt("norway") },
  { slug: "finland", name: "Finland", countryCode: "FI", landmark: "Helsinki harbour", ...SCHENGEN_C, ...sgt("finland") },
  { slug: "denmark", name: "Denmark", countryCode: "DK", landmark: "Nyhavn, Copenhagen", ...SCHENGEN_C, ...sgt("denmark") },
  { slug: "czech-republic", name: "Czech Republic", countryCode: "CZ", landmark: "Charles Bridge, Prague", ...SCHENGEN_C, ...sgt("czechrepublic") },
  { slug: "iceland", name: "Iceland", countryCode: "IS", landmark: "Icelandic coastline", ...SCHENGEN_C, ...sgt("iceland") },
  { slug: "belgium", name: "Belgium", countryCode: "BE", landmark: "Grand Place, Brussels", ...SCHENGEN_C, ...sgt("belgium") },
  {
    slug: "new-zealand", name: "New Zealand", countryCode: "NZ", region: "oceania",
    visaName: "Visitor visa or NZeTA", processing: "1 to 3 weeks",
    validity: "Up to 9 months", entry: "Multiple entry",
    landmark: "Milford Sound", purposes: ["tourist", "business"], ...sgt("newzealand"),
  },
  {
    slug: "russia", name: "Russia", countryCode: "RU", region: "russia",
    visaName: "Unified e-visa or tourist visa", processing: "4 to 7 working days",
    validity: "Up to 16 days (e-visa) or as invited", entry: "Single entry",
    landmark: "Red Square, Moscow", purposes: ["tourist", "business"], ...sgt("russia"),
  },
  {
    slug: "saudi-arabia-umrah", name: "Saudi Arabia (Umrah)", countryCode: "SA", region: "gulf",
    visaName: "Umrah or tourist visa", processing: "3 to 7 working days",
    validity: "Up to 90 days", entry: "Single or multiple entry",
    landmark: "Masjid al-Haram, Makkah", purposes: ["tourist"], ...sgt("umrah"),
  },
];

export const POPULAR_VISAS = VISA_DESTINATIONS.filter((v) => v.popular).sort(
  (a, b) => (a.popular ?? 0) - (b.popular ?? 0),
);

/** Schengen member states (29 as of 2025). */
export const SCHENGEN_MEMBERS = [
  "AT", "BE", "BG", "HR", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IS", "IT", "LV", "LI",
  "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "CH",
] as const;

/** General document checklist per region. Requirements depend on passport and residence. */
export const VISA_DOCUMENTS: Record<VisaRegion, string[]> = {
  schengen: [
    "Passport valid for at least 3 months after you return, with 2 blank pages",
    "Residence visa or permit for the country you apply from (if you're not a citizen)",
    "Two recent photos to Schengen specification",
    "Return flight reservation",
    "Hotel bookings or an invitation letter",
    "Travel insurance with at least EUR 30,000 medical cover",
    "Bank statements for the last 3 to 6 months",
    "Salary certificate or no-objection letter from your employer",
  ],
  "north-america": [
    "Passport valid for at least 6 months",
    "Residence visa or permit for the country you apply from (if you're not a citizen)",
    "Recent passport photo",
    "Proof of employment or business ownership",
    "Bank statements for the last 3 to 6 months",
    "Travel plan and hotel bookings or host details",
    "Online application form (DS-160 for the US, IMM 5257 for Canada)",
  ],
  uk: [
    "Passport valid for the length of your stay",
    "Residence visa or permit for the country you apply from (if you're not a citizen)",
    "Bank statements for the last 6 months",
    "Proof of accommodation in the UK",
    "Flight reservation",
    "Employment letter or proof of income",
  ],
  asia: [
    "Passport valid for at least 6 months, with blank pages",
    "Residence visa or permit for the country you apply from (if you're not a citizen)",
    "Recent passport photo",
    "Flight reservation and hotel bookings",
    "Bank statements for the last 3 months",
    "Employment letter or business documents",
  ],
  oceania: [
    "Passport valid for at least 6 months",
    "Residence visa or permit for the country you apply from (if you're not a citizen)",
    "Recent passport photo",
    "Bank statements for the last 3 months",
    "Return or onward travel booking",
    "Health and character declarations",
  ],
  gulf: [
    "Passport valid for at least 6 months",
    "Residence visa or GCC national ID",
    "Recent photo on a white background",
    "Vaccination certificates where required",
    "Hotel bookings in Makkah and Madinah",
    "Return flight reservation",
  ],
  russia: [
    "Passport valid for at least 6 months, with 2 blank pages",
    "Recent photo on a white background",
    "Return flight reservation",
    "Hotel booking or tourist voucher",
    "Travel insurance valid in Russia",
    "Bank statements for the last 3 months",
  ],
};

export function findVisa(slug: string) {
  return VISA_DESTINATIONS.find((v) => v.slug === slug);
}
