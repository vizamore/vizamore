// Local copies of the HolidayBud content types the seed snapshots use.
export type AddOn = { id: string; label: string; description: string; priceAED: number };
export type ItineraryDay = { day: number; title: string; detail: string };
export type HolidayPackage = {
  slug: string; destinationSlug: string; title: string; summary: string; nights: number; days: number;
  priceFromAED: number; category: string; categoryLabel: string; departureCity: string;
  hotelTier: "3-star" | "4-star" | "5-star"; inclusions: string[]; exclusions: string[];
  itinerary: ItineraryDay[]; addOns: AddOn[]; image: string; featured?: boolean; featuredOrder: number; expiresAt: string | null;
};
export type Destination = {
  slug: string; name: string; country: string; region: string; tagline: string; blurb: string; heroImage: string;
  gallery: string[]; visaType: string; visaNote: string; bestMonths: string[]; flightHoursFromDXB: number;
  localCurrency: string; timeDiffFromUAE: string; tags: string[]; peakMonths: string[]; peakSurchargePercent: number;
  heroFeatured: boolean; heroOrder: number; homeFeatured: boolean; homeOrder: number;
};
