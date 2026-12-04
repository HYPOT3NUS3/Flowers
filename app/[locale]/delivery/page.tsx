import { deliveryZones } from "@/content/delivery/zones";
import { Locale } from "@/lib/localization/config";
import { formatCurrency, text } from "@/lib/localization/strings";

export default async function DeliveryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const copy = {
    label: locale === "ru" ? "Озеро Комо" : locale === "it" ? "Lago di Como" : "Lake Como",
    title: locale === "ru" ? "Доставка" : locale === "it" ? "Consegna" : "Delivery",
    fee: locale === "ru" ? "Стоимость" : locale === "it" ? "Costo" : "Fee",
    manualQuote:
      locale === "ru"
        ? "Для сложных адресов доступен индивидуальный расчет."
        : locale === "it"
          ? "Per destinazioni complesse è disponibile un preventivo personalizzato."
          : "Manual quote available for complex destinations."
  };

  return (
    <section className="container-shell py-14 text-center md:py-20">
      <p className="label text-toile">{copy.label}</p>
      <h1 className="page-title mx-auto mt-4 max-w-4xl">{copy.title}</h1>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {deliveryZones.filter((zone) => zone.active && !zone.hideOnDeliveryPage).map((zone) => (
          <article key={zone.zoneName.en} className="surface-panel rounded-[1.25rem] p-6">
            <h2 className="section-title">{text(zone.zoneName, locale)}</h2>
            <p className="mt-4 text-sm leading-7 text-graphite">{zone.townLabels.map((town) => text(town, locale)).join(", ")}</p>
            <p className="mt-4 text-sm">{copy.fee}: {formatCurrency(zone.deliveryFee, locale)}</p>
            {zone.manualQuote ? <p className="mt-2 text-sm text-toile">{copy.manualQuote}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}
