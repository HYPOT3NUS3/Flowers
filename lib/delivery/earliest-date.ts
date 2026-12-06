import { LAST_SLOT_START, timeSlots } from "@/lib/delivery/time-slots";
import { Locale } from "@/lib/localization/config";

// The studio works on Lake Como time, whatever time zone the customer or the server is in.
export const STUDIO_TIME_ZONE = "Europe/Rome";

const HOUR_MS = 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Day and time of a moment as seen on Lake Como: "2026-12-06T14:30". Strings in this form sort by time. */
function studioMoment(moment: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: STUDIO_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    })
      .formatToParts(moment)
      .map((part) => [part.type, part.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** Today (YYYY-MM-DD) on Lake Como. */
export function studioToday(now: Date = new Date()) {
  return studioMoment(now).slice(0, 10);
}

function addDays(date: string, days: number) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** When an order placed now, needing `leadTimeHours` of notice, is ready to leave the studio. */
function readyMoment(leadTimeHours: number, now: Date) {
  return studioMoment(new Date(now.getTime() + Math.max(0, leadTimeHours) * HOUR_MS));
}

/**
 * Earliest delivery day for an order that needs `leadTimeHours` of notice: the day it is ready, or
 * the next day when it is ready after the last delivery window has opened.
 * Pass the LONGER of the product preparation time and the delivery zone notice time.
 */
export function earliestDeliveryDate(leadTimeHours: number, now: Date = new Date()) {
  const ready = readyMoment(leadTimeHours, now);
  const day = ready.slice(0, 10);
  return ready <= `${day}T${LAST_SLOT_START}` ? day : addDays(day, 1);
}

/** True for a real calendar day written as YYYY-MM-DD (rejects 2026-02-31). */
export function isRealIsoDate(date: string) {
  if (!ISO_DATE.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

/** Latest day the forms accept. Only there to catch a mistyped year (2062 for 2026). */
export function latestDeliveryDate(now: Date = new Date()) {
  return addDays(studioToday(now), 2 * 365);
}

/** True when `date` is a real day from the earliest allowed one up to the latest. */
export function isDeliveryDateAllowed(date: string, leadTimeHours: number, now: Date = new Date()) {
  if (!isRealIsoDate(date)) return false;
  return date >= earliestDeliveryDate(leadTimeHours, now) && date <= latestDeliveryDate(now);
}

/**
 * True when the order is ready before the chosen window opens on that day. "Any time" and "By
 * appointment" only need the day itself.
 */
export function isSlotAllowed(date: string, slotId: string, leadTimeHours: number, now: Date = new Date()) {
  const slot = timeSlots.find((item) => item.id === slotId);
  if (!slot || !isDeliveryDateAllowed(date, leadTimeHours, now)) return false;
  return !slot.start || readyMoment(leadTimeHours, now) <= `${date}T${slot.start}`;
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
