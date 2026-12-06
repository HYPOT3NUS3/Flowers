import { setRequestLocale } from "next-intl/server";
import { CartPageClient } from "@/components/cart/cart-page-client";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "cart", "/cart", { noindex: true });
}

export default async function CartPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CartPageClient locale={locale} />;
}
