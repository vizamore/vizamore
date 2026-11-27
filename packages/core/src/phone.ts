import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";

export type PhoneInput = { country: string; number: string };

/**
 * Validates a national or international number against the picked country
 * and returns E.164, or null when it isn't a plausible number.
 */
export function toE164(input: PhoneInput): string | null {
  const raw = input.number.trim();
  if (!raw) return null;
  const parsed = raw.startsWith("+")
    ? parsePhoneNumberFromString(raw)
    : parsePhoneNumberFromString(raw, input.country.toUpperCase() as CountryCode);
  if (!parsed || !parsed.isValid()) return null;
  return parsed.number;
}

export function formatPhone(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164);
  return parsed ? parsed.formatInternational() : e164;
}
