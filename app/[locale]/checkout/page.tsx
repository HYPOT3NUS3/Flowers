import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Locale } from "@/lib/localization/config";
import { products } from "@/content/products/products";

// Preparation hours per product, so the date picker can respect the slowest item in the bag.
const leadTimes = Object.fromEntries(products.map((product) => [product.slug, product.minimumLeadTimeHours]));

export default async function CheckoutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return (
    <section className="container-shell py-14">
      <h1 className="page-title">{locale === "ru" ? "Оформление заказа" : locale === "it" ? "Conferma ordine" : "Checkout"}</h1>
      <div className="mt-10">
        <CheckoutForm locale={locale} leadTimes={leadTimes} />
      </div>
    </section>
  );
}
