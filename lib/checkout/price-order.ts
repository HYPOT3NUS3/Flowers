import { z } from "zod";
import { getProduct } from "@/content/products/products";
import { isBespokeProduct } from "@/content/products/types";
import { findDeliveryZone } from "@/lib/delivery/find-zone";
import { orderLeadHours } from "@/lib/delivery/lead-time";
import { earliestDeliveryDate, isDeliveryDateAllowed, isRealIsoDate, isSlotAllowed } from "@/lib/delivery/earliest-date";
import { timeSlots } from "@/lib/delivery/time-slots";
import { Locale, locales } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

const MAX_QUANTITY_PER_LINE = 20;
const MAX_LINES = 20;

/**
 * What the browser may send for a card payment. Prices and fees are deliberately absent:
 * any `price`, `title` or `deliveryFee` field the browser adds is dropped by the parser.
 */
export const checkoutRequestSchema = z.object({
  locale: z.enum(locales),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_LINE)
      })
    )
    .min(1)
    .max(MAX_LINES),
  delivery: z.object({
    town: z.string().trim().max(80).optional(),
    postalCode: z.string().trim().max(12).optional(),
    date: z.string().trim().refine(isRealIsoDate, "Expected a real YYYY-MM-DD date"),
    timeSlot: z.enum(timeSlots.map((slot) => slot.id) as [string, ...string[]])
  })
});

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export type PricedLine = {
  slug: string;
  title: string;
  quantity: number;
  unitAmountCents: number;
};

export type PricedOrder = {
  locale: Locale;
  lines: PricedLine[];
  zoneName: string;
  deliveryFeeCents: number;
  subtotalCents: number;
  totalCents: number;
  deliveryDate: string;
  deliveryTimeSlot: string;
  town: string;
  postalCode: string;
};

export type PricingFailure =
  | { code: "unknown_product"; slug: string }
  | { code: "not_purchasable"; slug: string }
  | { code: "unknown_zone" }
  | { code: "manual_quote" }
  | { code: "date_too_early"; earliestDate: string }
  | { code: "time_too_early" };

export type PricingResult = { ok: true; order: PricedOrder } | { ok: false; failure: PricingFailure };

const toCents = (euros: number) => Math.round(euros * 100);

/**
 * Prices an order from the catalogue and the delivery zones only.
 * Nothing price-related is taken from the browser.
 */
export function priceOrder(request: CheckoutRequest, now: Date = new Date()): PricingResult {
  const { locale, items, delivery } = request;
  const lines: PricedLine[] = [];
  let longestProductLeadHours = 0;

  for (const item of items) {
    const product = getProduct(item.slug);
    if (!product) return { ok: false, failure: { code: "unknown_product", slug: item.slug } };
    if (!product.available || isBespokeProduct(product)) {
      return { ok: false, failure: { code: "not_purchasable", slug: item.slug } };
    }
    longestProductLeadHours = Math.max(longestProductLeadHours, product.minimumLeadTimeHours);
    lines.push({
      slug: product.slug,
      title: text(product.title, locale),
      quantity: item.quantity,
      unitAmountCents: toCents(product.exactPrice)
    });
  }

  const zone = findDeliveryZone(delivery);
  if (!zone) return { ok: false, failure: { code: "unknown_zone" } };
  // Far zone: the delivery price is agreed by hand, so it cannot be charged online.
  if (zone.manualQuote) return { ok: false, failure: { code: "manual_quote" } };

  const leadHours = orderLeadHours([longestProductLeadHours], delivery);
  if (!isDeliveryDateAllowed(delivery.date, leadHours, now)) {
    return { ok: false, failure: { code: "date_too_early", earliestDate: earliestDeliveryDate(leadHours, now) } };
  }

  if (!isSlotAllowed(delivery.date, delivery.timeSlot, leadHours, now)) {
    return { ok: false, failure: { code: "time_too_early" } };
  }

  const subtotalCents = lines.reduce((sum, line) => sum + line.unitAmountCents * line.quantity, 0);
  const deliveryFeeCents = toCents(zone.deliveryFee);

  return {
    ok: true,
    order: {
      locale,
      lines,
      zoneName: text(zone.zoneName, locale),
      deliveryFeeCents,
      subtotalCents,
      totalCents: subtotalCents + deliveryFeeCents,
      deliveryDate: delivery.date,
      deliveryTimeSlot: delivery.timeSlot,
      town: delivery.town ?? "",
      postalCode: delivery.postalCode ?? ""
    }
  };
}
