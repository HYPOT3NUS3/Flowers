import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { deliveryZones } from "@/content/delivery/zones";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "delivery", "/delivery");
}

export default async function DeliveryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const home = await getTranslations({ locale, namespace: "home" });
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  // Fees vary with the address and are confirmed with the order, so none is shown here.
  const zones = deliveryZones.filter((zone) => zone.active);
  const steps = [
    {
      title: t("Выберите букет или напишите нам", "Choose a bouquet or write to us", "Scegli un bouquet o scrivici"),
      text: t("Добавьте композицию в корзину или опишите, что хотите, в WhatsApp.", "Add an arrangement to the bag, or describe what you would like on WhatsApp.", "Aggiungi una composizione al carrello o descrivi cosa desideri su WhatsApp.")
    },
    {
      title: t("Мы подтверждаем детали", "We confirm the details", "Confermiamo i dettagli"),
      text: t("В WhatsApp согласуем цветы, адрес, время и стоимость доставки.", "On WhatsApp we agree the flowers, the address, the time and the delivery fee.", "Su WhatsApp concordiamo fiori, indirizzo, orario e costo della consegna.")
    },
    {
      title: t("Доставляем в согласованный день", "We deliver on the agreed day", "Consegniamo nel giorno concordato"),
      text: t("Привозим цветы по адресу: домой, в отель или на виллу.", "We bring the flowers to the address: a home, a hotel or a villa.", "Portiamo i fiori all'indirizzo: casa, hotel o villa.")
    }
  ];

  return (
    <>
      <section className="container-shell pb-12 pt-10 md:pb-16 md:pt-16">
        <p className="label text-toile">{t("Озеро Комо", "Lake Como", "Lago di Como")}</p>
        <h1 data-enter className="page-title mt-4 max-w-[14ch]">{t("Доставка", "Delivery", "Consegna")}</h1>
        <p className="mt-6 max-w-[58ch] text-lg leading-8 text-graphite [text-wrap:pretty]">{home("deliveryText")}</p>
      </section>

      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title">{t("Как это работает", "How it works", "Come funziona")}</h2>
          <ol className="mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
            {steps.map((step, index) => (
              <li key={step.title} className="border-t border-[var(--border)] pt-5">
                <span aria-hidden="true" className="service-step-number">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-medium text-ink">{step.title}</h3>
                <p className="mt-2 max-w-[38ch] leading-7 text-graphite [text-wrap:pretty]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-shell section-pad">
        <h2 data-reveal="lines" className="section-title">{t("Куда мы доставляем", "Where we deliver", "Dove consegniamo")}</h2>
        <p className="mt-4 max-w-[58ch] text-graphite">
          {t("Комо, города на озере и соседние города. Стоимость зависит от адреса — мы назовём её в WhatsApp до подтверждения заказа.", "Como, the lake towns and nearby cities. The fee depends on the address: we tell you on WhatsApp before the order is confirmed.", "Como, i paesi del lago e le città vicine. Il costo dipende dall'indirizzo: te lo comunichiamo su WhatsApp prima di confermare l'ordine.")}
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {zones.map((zone) => (
            <article key={zone.zoneName.en} className="surface-panel rounded-[1.25rem] p-6">
              <h3 className="font-serif text-2xl font-medium leading-tight text-ink">{text(zone.zoneName, locale)}</h3>
              <p className="mt-3 text-sm leading-7 text-graphite">{zone.townLabels.map((town) => text(town, locale)).join(", ")}</p>
              {zone.manualQuote ? <p className="mt-3 text-sm text-toile">{t("Стоимость рассчитываем индивидуально.", "The fee is quoted individually.", "Il costo è calcolato su richiesta.")}</p> : null}
            </article>
          ))}
        </div>
        <div className="mt-10 grid gap-2.5 sm:flex sm:flex-wrap">
          <Link href={`/${locale}/shop`} className="button-primary">{t("Смотреть коллекции", "View collections", "Scopri le collezioni")}</Link>
          <a href={whatsappUrl(t("Здравствуйте! Вопрос о доставке.", "Hello! A question about delivery.", "Buongiorno! Una domanda sulla consegna."))} className="button-secondary">
            {t("Спросить в WhatsApp", "Ask on WhatsApp", "Chiedi su WhatsApp")}
          </a>
        </div>
      </section>
    </>
  );
}
