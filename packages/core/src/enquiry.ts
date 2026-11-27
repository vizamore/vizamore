import { z } from "zod";
import { COUNTRIES } from "./data/countries";
import { VISA_DESTINATIONS } from "./data/visas";
import { isIsoDate, nightsBetween, todayInDubai } from "./dates";
import { toE164 } from "./phone";
import type { Service } from "./services";

const COUNTRY_CODES = new Set(COUNTRIES.map((c) => c.code));

/** Visa destination values: "schengen" or an ISO2 country code. */
export function isVisaDestinationValue(v: string): boolean {
  return v === "schengen" || COUNTRY_CODES.has(v);
}

const isoDate = z
  .string()
  .refine(isIsoDate, { message: "Pick a date." })
  .refine((v) => v >= todayInDubai(), { message: "Pick a date from today onwards." });

export const phoneSchema = z
  .object({
    country: z.string().length(2, "Pick a country code."),
    number: z.string().trim().min(4, "Enter your phone number.").max(24, "That number looks too long."),
  })
  .transform((p, ctx) => {
    const e164 = toE164(p);
    if (!e164) {
      ctx.addIssue({ code: "custom", message: "Check the number. It doesn't look right for that country.", path: ["number"] });
      return z.NEVER;
    }
    return { country: p.country.toUpperCase(), e164 };
  });

const place = z.string().trim().min(2, "Tell us where.").max(120);

export const visaEnquiry = z.object({
  service: z.literal("visa"),
  destination: z.string().refine(isVisaDestinationValue, { message: "Pick a destination." }),
  purpose: z.enum(["tourist", "business"]),
  phone: phoneSchema,
});

export const tourEnquiry = z
  .object({
    service: z.literal("tour"),
    destinations: z.array(z.string().min(2).max(120)).min(1, "Pick at least one destination.").max(10, "Pick up to 10 destinations."),
    dateFrom: isoDate,
    dateTo: isoDate,
    phone: phoneSchema,
  })
  .refine((v) => v.dateTo >= v.dateFrom, { message: "The end date is before the start date.", path: ["dateTo"] });

export const flightEnquiry = z
  .object({
    service: z.literal("flight"),
    tripType: z.enum(["oneway", "return"]),
    from: place,
    to: place,
    departDate: isoDate,
    returnDate: isoDate.optional(),
    phone: phoneSchema,
  })
  .refine((v) => v.from.toLowerCase() !== v.to.toLowerCase(), { message: "From and To are the same.", path: ["to"] })
  .refine((v) => v.tripType === "oneway" || !!v.returnDate, { message: "Pick a return date.", path: ["returnDate"] })
  .refine((v) => !v.returnDate || v.returnDate >= v.departDate, { message: "Return is before departure.", path: ["returnDate"] });

export const hotelEnquiry = z
  .object({
    service: z.literal("hotel"),
    location: place,
    checkIn: isoDate,
    checkOut: isoDate,
    nights: z.coerce.number().int().min(1, "At least one night.").max(90, "Up to 90 nights."),
    phone: phoneSchema,
  })
  .refine((v) => v.checkOut > v.checkIn, { message: "Check-out must be after check-in.", path: ["checkOut"] })
  .refine((v) => nightsBetween(v.checkIn, v.checkOut) === v.nights, { message: "Nights don't match the dates.", path: ["nights"] });

export const insuranceEnquiry = z
  .object({
    service: z.literal("insurance"),
    countries: z.array(z.string().refine((c) => COUNTRY_CODES.has(c) || c === "schengen")).min(1, "Pick at least one country.").max(20),
    dateFrom: isoDate,
    dateTo: isoDate,
    phone: phoneSchema,
  })
  .refine((v) => v.dateTo >= v.dateFrom, { message: "The end date is before the start date.", path: ["dateTo"] });

export const enquirySchema = z.discriminatedUnion("service", [
  visaEnquiry,
  tourEnquiry,
  flightEnquiry,
  hotelEnquiry,
  insuranceEnquiry,
]);

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;
/** Enquiry without the phone, as stored in Lead.details. */
export type EnquiryDetails = DistributiveOmit<Enquiry, "phone">;
type DistributiveOmit<T, K extends keyof any> = T extends unknown ? Omit<T, K> : never;

/** Where on the site the enquiry was sent from. */
export const enquiryMeta = z.object({
  source: z.string().max(80).default("site"),
  packageSlug: z.string().max(120).optional(),
  /** Honeypot. Real people leave it empty. */
  website: z.string().max(0).optional().or(z.literal("")),
  /** Epoch ms when the form was rendered, for a minimum fill time. */
  startedAt: z.coerce.number().optional(),
});

// ---------- display helpers ----------

const countryName = (code: string) =>
  code === "schengen" ? "Schengen Area" : (COUNTRIES.find((c) => c.code === code)?.name ?? code);

export function destinationLabel(value: string): string {
  return countryName(value);
}

/** One-line summary for lists and departures-board rows. */
export function summariseEnquiry(d: EnquiryDetails): string {
  switch (d.service) {
    case "visa":
      return `${countryName(d.destination)} ${d.purpose} visa`;
    case "tour":
      return d.destinations.map((x) => (x.length === 2 ? countryName(x) : x)).join(", ");
    case "flight":
      return `${d.from} → ${d.to}${d.tripType === "return" ? " (return)" : ""}`;
    case "hotel":
      return `${d.location}, ${d.nights} night${d.nights === 1 ? "" : "s"}`;
    case "insurance":
      return d.countries.map(countryName).join(", ");
  }
}

/** The headline destination for a lead, used in tables and the board. */
export function enquiryDestination(d: EnquiryDetails): string {
  switch (d.service) {
    case "visa":
      return countryName(d.destination);
    case "tour":
      return d.destinations.map((x) => (x.length === 2 ? countryName(x) : x))[0] ?? "";
    case "flight":
      return d.to;
    case "hotel":
      return d.location;
    case "insurance":
      return countryName(d.countries[0] ?? "");
  }
}

export function enquiryDates(d: EnquiryDetails): { from?: string; to?: string } {
  switch (d.service) {
    case "visa":
      return {};
    case "tour":
    case "insurance":
      return { from: d.dateFrom, to: d.dateTo };
    case "flight":
      return { from: d.departDate, to: d.returnDate };
    case "hotel":
      return { from: d.checkIn, to: d.checkOut };
  }
}

export const VISA_SLUG_BY_CODE: Record<string, string> = Object.fromEntries(
  VISA_DESTINATIONS.map((v) => [v.countryCode ?? "schengen", v.slug]),
);

export function serviceOf(d: EnquiryDetails): Service {
  return d.service;
}
