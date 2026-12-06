import { z } from "zod";
import { timeSlots } from "@/lib/delivery/time-slots";

/** Today's date in Italy as YYYY-MM-DD (the studio's calendar, not the visitor's). */
export function todayInRome() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());
}

const optionalText = z.string().trim().optional();

// Only what the studio needs to reply: a name, a way to reach you and a few words.
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  phone: z.string().trim().min(6, "Please enter a telephone or WhatsApp number."),
  message: z.string().trim().min(2, "Please add a few words."),
  email: z.union([z.literal(""), z.string().trim().email("Please enter a valid email address.")]).optional(),
  occasion: optionalText,
  date: z
    .string()
    .optional()
    .refine((value) => !value || value >= todayInRome(), "Please choose a date from today."),
  budget: optionalText,
  preferredLanguage: z.enum(["ru", "en", "it"])
});

// An order request: flowers, price, delivery and time are confirmed by the studio in WhatsApp.
export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Enter the customer name."),
    customerEmail: z.union([z.literal(""), z.string().trim().email("Enter a valid customer email.")]).optional(),
    customerPhone: z.string().trim().min(6, "Enter the customer telephone."),
    selfRecipient: z.boolean().default(false),
    recipientName: optionalText,
    recipientPhone: optionalText,
    anonymousDelivery: z.boolean().default(false),
    street: z.string().trim().min(4, "Enter the street address."),
    apartment: optionalText,
    town: z.string().trim().min(2, "Enter the town."),
    postalCode: optionalText,
    deliveryDate: z.string().min(1, "Choose a delivery date."),
    deliveryTimeSlot: z.string().refine((id) => timeSlots.some((slot) => slot.id === id), "Choose a delivery time slot."),
    deliveryInstructions: optionalText,
    conciergeContact: optionalText,
    cardMessage: optionalText,
    blankCard: z.boolean().default(false),
    anonymousSender: z.boolean().default(false),
    terms: z.literal(true, { error: "Accept the terms to continue." }),
    seasonalDisclaimer: z.literal(true, { error: "Acknowledge the seasonal floral disclaimer." })
  })
  .superRefine((values, ctx) => {
    if (values.selfRecipient) return;
    if (!values.recipientName || values.recipientName.length < 2) {
      ctx.addIssue({ code: "custom", path: ["recipientName"], message: "Enter the recipient name." });
    }
    if (!values.recipientPhone || values.recipientPhone.length < 6) {
      ctx.addIssue({ code: "custom", path: ["recipientPhone"], message: "Enter the recipient telephone." });
    }
  });
