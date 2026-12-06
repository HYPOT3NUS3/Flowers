import { z } from "zod";
import { deliveryTowns, OTHER_TOWN } from "@/content/delivery/zones";
import { isRealIsoDate, latestDeliveryDate, studioToday } from "@/lib/delivery/earliest-date";
import { timeSlots } from "@/lib/delivery/time-slots";

/** Longest text each field takes. The forms stop typing there, so a WhatsApp link never gets too long to open. */
export const limits = {
  name: 80,
  phone: 30,
  email: 120,
  short: 120,
  address: 160,
  postalCode: 12,
  notes: 400,
  card: 300,
  message: 1000
} as const;

// Messages here are for developers; the forms show their own text in the visitor's language.
const optionalText = (max: number) => z.string().trim().max(max).optional();
const name = z.string().trim().min(2, "Enter a name.").max(limits.name);
/** Any way of writing a number, as long as it has at least 6 digits and no letters. */
const isPhone = (value: string) => /^[+\d\s().\-/]+$/.test(value) && value.replace(/\D/g, "").length >= 6;
const phone = z.string().trim().max(limits.phone).refine(isPhone, "Enter a telephone number.");
const optionalEmail = z.union([z.literal(""), z.string().trim().max(limits.email).email("Enter a valid email.")]).optional();

// Only what the studio needs to reply: a name, a way to reach you and a few words.
export const enquirySchema = z.object({
  name,
  phone,
  message: z.string().trim().min(2, "Add a few words.").max(limits.message),
  email: optionalEmail,
  occasion: optionalText(limits.short),
  date: z
    .string()
    .optional()
    .refine((value) => !value || (isRealIsoDate(value) && value >= studioToday() && value <= latestDeliveryDate()), "Choose a date from today."),
  budget: optionalText(limits.short),
  venue: optionalText(limits.address),
  guests: optionalText(limits.short),
  preferredLanguage: z.enum(["ru", "en", "it"]).optional()
});

// An order request: flowers, price, delivery and time are confirmed by the studio in WhatsApp.
export const checkoutSchema = z.object({
  customerName: name,
  customerEmail: optionalEmail,
  customerPhone: phone,
  selfRecipient: z.boolean().default(false),
  recipientName: optionalText(limits.name),
  recipientPhone: optionalText(limits.phone),
  street: z.string().trim().min(4, "Enter the street address.").max(limits.address),
  apartment: optionalText(limits.address),
  town: z.string().refine((id) => id === OTHER_TOWN || deliveryTowns.some((town) => town.id === id), "Choose the town."),
  otherTown: optionalText(limits.name),
  postalCode: optionalText(limits.postalCode),
  deliveryDate: z.string().refine(isRealIsoDate, "Choose a delivery date."),
  deliveryTimeSlot: z.string().refine((id) => timeSlots.some((slot) => slot.id === id), "Choose a delivery time slot."),
  deliveryInstructions: optionalText(limits.notes),
  conciergeContact: optionalText(limits.address),
  cardMessage: optionalText(limits.card),
  anonymousSender: z.boolean().default(false),
  terms: z.literal(true, { error: "Accept the terms to continue." })
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutOutput = z.output<typeof checkoutSchema>;

/** Checks every field at once, so the customer sees all the missing ones together and not one round at a time. */
export function validateCheckout(values: CheckoutInput): { data: CheckoutOutput } | { invalid: (keyof CheckoutInput)[] } {
  const parsed = checkoutSchema.safeParse(values);
  const invalid = new Set(parsed.success ? [] : parsed.error.issues.map((issue) => issue.path[0] as keyof CheckoutInput));
  // Fields that only count after another answer.
  if (values.town === OTHER_TOWN && (values.otherTown ?? "").trim().length < 2) invalid.add("otherTown");
  if (!values.selfRecipient) {
    if ((values.recipientName ?? "").trim().length < 2) invalid.add("recipientName");
    if (!isPhone((values.recipientPhone ?? "").trim())) invalid.add("recipientPhone");
  }
  return parsed.success && !invalid.size ? { data: parsed.data } : { invalid: [...invalid] };
}
