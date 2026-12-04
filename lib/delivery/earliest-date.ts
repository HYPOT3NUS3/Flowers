import { Locale } from "@/lib/localization/config";

// The studio works on Lake Como time, whatever time zone the customer or the server is in.
export const STUDIO_TIME_ZONE = "Europe/Rome";

const HOUR_MS = 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Calendar day (YYYY-MM-DD) of a moment, as seen on Lake Como. */
function studioDay(moment: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: STUDIO_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(moment);
}

/**
 * Earliest delivery day for an order that needs `leadTimeHours` of notice.
 * Pass the LONGER of the product preparation time and the delivery zone notice time.
 */
export function earliestDeliveryDate(leadTimeHours: number, now: Date = new Date()) {
  return studioDay(new Date(now.getTime() + Math.max(0, leadTimeHours) * HOUR_MS));
}

/** True for a real calendar day written as YYYY-MM-DD (rejects 2026-02-31). */
export function isRealIsoDate(date: string) {
  if (!ISO_DATE.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

/** True when `date` is a real YYYY-MM-DD day on or after the earliest allowed day. */
export function isDeliveryDateAllowed(date: string, leadTimeHours: number, now: Date = new Date()) {
  if (!isRealIsoDate(date)) return false;
  // YYYY-MM-DD strings sort the same way as the days they name.
  return date >= earliestDeliveryDate(leadTimeHours, now);
}

const dateLocales: Record<Locale, string> = { ru: "ru-RU", en: "en-GB", it: "it-IT" };

/** "5 December 2026" style label for a YYYY-MM-DD day, in the visitor's language. */
export function formatDeliveryDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(dateLocales[locale], {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(`${date}T00:00:00Z`));
}
