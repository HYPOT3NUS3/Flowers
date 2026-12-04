import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Locale } from "@/lib/localization/config";
import { products } from "@/content/products/products";
import { text } from "@/lib/localization/strings";
import { pageMetadata } from "@/lib/seo/page-metadata";

// Preparation hours per product, so the date picker can respect the slowest item in the bag.
const leadTimes = Object.fromEntries(products.map((product) => [product.slug, product.minimumLeadTimeHours]));

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "checkout", "/checkout", { noindex: true });
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  // Names in this page's language, so an item added on another language page is not mixed in.
  const titles = Object.fromEntries(products.map((product) => [product.slug, text(product.title, locale)]));
  return (
    <section className="container-shell py-14">
      <h1 className="page-title">{locale === "ru" ? "Заявка на заказ" : locale === "it" ? "Richiesta d'ordine" : "Order request"}</h1>
      <div className="mt-10">
        <CheckoutForm locale={locale} leadTimes={leadTimes} titles={titles} />
      </div>
    </section>
  );
}
