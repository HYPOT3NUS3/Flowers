import { Locale } from "@/lib/localization/config";
import { LocalizedText, text } from "@/lib/localization/strings";

/**
 * The one list of delivery times, used by the product page, the bag, the checkout and the WhatsApp
 * message. The `id` is what gets saved; the label is only shown, so switching language never loses
 * the customer's choice.
 */
export const timeSlots: { id: string; label: LocalizedText }[] = [
  { id: "10:00-12:00", label: { ru: "10:00-12:00", en: "10:00-12:00", it: "10:00-12:00" } },
  { id: "12:00-15:00", label: { ru: "12:00-15:00", en: "12:00-15:00", it: "12:00-15:00" } },
  { id: "15:00-18:00", label: { ru: "15:00-18:00", en: "15:00-18:00", it: "15:00-18:00" } },
  { id: "any", label: { ru: "Любое время", en: "Any time", it: "Qualsiasi orario" } },
  { id: "appointment", label: { ru: "По договорённости", en: "By appointment", it: "Su appuntamento" } }
];

/** The time to show for a saved id; "" when none was chosen. */
export function timeSlotLabel(id: string | undefined, locale: Locale) {
  const slot = timeSlots.find((item) => item.id === id);
  return slot ? text(slot.label, locale) : "";
}
