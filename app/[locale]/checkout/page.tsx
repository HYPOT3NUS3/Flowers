import { setRequestLocale } from "next-intl/server";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Locale } from "@/lib/localization/config";
import { products } from "@/content/products/products";
import { pageMetadata } from "@/lib/seo/page-metadata";

// Preparation hours per product, so the date picker can respect the slowest item in the bag.
const leadTimes = Object.fromEntries(products.map((product) => [product.slug, product.minimumLeadTimeHours]));

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "checkout", "/checkout", { noindex: true });
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <section className="container-shell py-14">
      <h1 className="page-title">{locale === "ru" ? "Заявка на заказ" : locale === "it" ? "Richiesta d'ordine" : "Order request"}</h1>
      <div className="mt-10">
        <CheckoutForm locale={locale} leadTimes={leadTimes} />
      </div>
    </section>
  );
}
