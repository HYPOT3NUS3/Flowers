import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { OrderSuccess } from "@/components/order/order-success";
import { Locale } from "@/lib/localization/config";
import { isPaidSession } from "@/lib/stripe/server";

// Reached after "Send request on WhatsApp" (and, when card payment is switched on, after paying). Never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OrderSuccessPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { session_id } = await searchParams;
  return <OrderSuccess locale={locale} paid={await isPaidSession(Array.isArray(session_id) ? session_id[0] : session_id)} />;
}
