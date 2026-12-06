import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { getStripe } from "@/lib/stripe/server";
import { checkoutRequestSchema, PricingFailure, priceOrder } from "@/lib/checkout/price-order";
import { formatDeliveryDate } from "@/lib/delivery/earliest-date";
import { defaultLocale, isLocale, Locale } from "@/lib/localization/config";
import { siteUrl } from "@/lib/seo/page-metadata";

type CheckoutApiTranslator = Awaited<ReturnType<typeof getTranslations<"checkoutApi">>>;

function failureMessage(failure: PricingFailure, t: CheckoutApiTranslator, locale: Locale) {
  switch (failure.code) {
    case "unknown_product":
      return t("unknownProduct");
    case "not_purchasable":
      return t("notPurchasable");
    case "unknown_zone":
      return t("unknownZone");
    case "manual_quote":
      return t("manualQuote");
    case "date_too_early":
      return t("dateTooEarly", { date: formatDeliveryDate(failure.earliestDate, locale) });
  }
}

/**
 * Card payment is switched off: orders are requests confirmed on WhatsApp.
 * The route answers 404 unless CARD_PAYMENTS_ENABLED is exactly "true" (test keys only until launch).
 */
const cardPaymentsEnabled = () => process.env.CARD_PAYMENTS_ENABLED === "true";

export async function POST(request: Request) {
  if (!cardPaymentsEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const body: unknown = await request.json().catch(() => null);
  const parsed = checkoutRequestSchema.safeParse(body);

  // The locale only picks the language of the error; it is never trusted for anything else.
  const rawLocale = (body as { locale?: unknown } | null)?.locale;
  const locale: Locale = parsed.success ? parsed.data.locale : typeof rawLocale === "string" && isLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = await getTranslations({ locale, namespace: "checkoutApi" });

  if (!parsed.success) {
    return NextResponse.json({ error: t("invalidRequest"), code: "invalid_request" }, { status: 400 });
  }

  const result = priceOrder(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: failureMessage(result.failure, t, locale), code: result.failure.code }, { status: 422 });
  }

  const { order } = result;
  const summary = {
    lines: order.lines,
    zoneName: order.zoneName,
    deliveryFeeCents: order.deliveryFeeCents,
    subtotalCents: order.subtotalCents,
    totalCents: order.totalCents,
    deliveryDate: order.deliveryDate
  };

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({
      demo: true,
      message: t("demo"),
      order: summary
    });
  }

  // The one site address setting (NEXT_PUBLIC_SITE_URL, else Netlify URL) used by every link.
  const base = siteUrl;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    currency: "eur",
    line_items: [
      ...order.lines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "eur",
          unit_amount: line.unitAmountCents,
          product_data: { name: line.title, metadata: { slug: line.slug } }
        }
      })),
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: order.deliveryFeeCents,
          product_data: { name: t("deliveryLine", { zone: order.zoneName }) }
        }
      }
    ],
    success_url: `${base}/${locale}/order-success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/${locale}/checkout`,
    metadata: {
      locale,
      deliveryZone: order.zoneName,
      deliveryTown: order.town,
      deliveryPostalCode: order.postalCode,
      deliveryDate: order.deliveryDate,
      expectedTotalCents: String(order.totalCents)
    }
  });

  return NextResponse.json({ url: session.url, order: summary });
}
