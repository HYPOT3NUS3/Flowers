import { Locale } from "@/lib/localization/config";
import { LocalizedText, text } from "@/lib/localization/strings";

/**
 * The one list of delivery times, used by the checkout, the delivery page and the WhatsApp message.
 * The `id` is what gets saved; the label is only shown, so switching language never loses the
 * customer's choice. `start` is the Lake Como time a window opens; without one, the time is agreed
 * by hand.
 */
export type TimeSlot = { id: string; start?: string; label: LocalizedText };

export const timeSlots: TimeSlot[] = [
  { id: "10:00-12:00", start: "10:00", label: { ru: "10:00–12:00", en: "10:00–12:00", it: "10:00–12:00" } },
  { id: "12:00-15:00", start: "12:00", label: { ru: "12:00–15:00", en: "12:00–15:00", it: "12:00–15:00" } },
  { id: "15:00-18:00", start: "15:00", label: { ru: "15:00–18:00", en: "15:00–18:00", it: "15:00–18:00" } },
  { id: "any", label: { ru: "Любое время", en: "Any time", it: "Qualsiasi orario" } },
  { id: "appointment", label: { ru: "По договорённости", en: "By appointment", it: "Su appuntamento" } }
];

/** Start of the last window of the day: an order ready after this goes out the next day. */
export const LAST_SLOT_START = timeSlots.reduce((last, slot) => (slot.start && slot.start > last ? slot.start : last), "00:00");

/** The time to show for a saved id; "" when none was chosen. */
export function timeSlotLabel(id: string | undefined, locale: Locale) {
  const slot = timeSlots.find((item) => item.id === id);
  return slot ? text(slot.label, locale) : "";
}
