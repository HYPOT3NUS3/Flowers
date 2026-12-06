import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { deliveryZones } from "@/content/delivery/zones";
import { products } from "@/content/products/products";
import { timeSlots } from "@/lib/delivery/time-slots";
import { orderLeadHours } from "@/lib/delivery/lead-time";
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
  setRequestLocale(locale);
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

  // Notice and times come from the catalogue and the order form, so this page always agrees with them.
  const notice = products.filter((product) => product.available).map((product) => product.minimumLeadTimeHours);
  const [shortest, longest] = [orderLeadHours([Math.min(...notice)]), orderLeadHours(notice)];
  const hoursRu = { one: "час", few: "часа" }[new Intl.PluralRules("ru").select(shortest) as string] ?? "часов";
  const longestDays = Math.ceil(longest / 24);
  const windows = timeSlots.filter((slot) => slot.start).map((slot) => text(slot.label, locale)).join(", ");
  const goodToKnow = [
    {
      title: t("Когда заказать", "When to order", "Quando ordinare"),
      text: t(
        `Минимум за ${shortest} ${hoursRu}, большие композиции — до ${longestDays} дней. Срок указан на странице каждого букета.`,
        `At least ${shortest} hours ahead; large arrangements need up to ${longestDays} days. Each bouquet's page shows its notice.`,
        `Almeno ${shortest} ore prima; le composizioni grandi richiedono fino a ${longestDays} giorni. I tempi sono sulla pagina di ogni bouquet.`
      )
    },
    {
      title: t("Время доставки", "Delivery times", "Orari di consegna"),
      text: t(`Окна на выбор: ${windows}. Другое время — по договорённости.`, `Choose a window: ${windows}. Other times by appointment.`, `Fasce a scelta: ${windows}. Altri orari su appuntamento.`)
    },
    {
      title: t("Отели и виллы", "Hotels and villas", "Hotel e ville"),
      text: t("Укажите в заявке название отеля или виллы и контакт консьержа — так мы согласуем передачу букета.", "Add the hotel or villa name and the concierge contact to your request, so we can arrange the handover.", "Indica nella richiesta il nome dell'hotel o della villa e il contatto del concierge, così concordiamo la consegna.")
    },
    {
      title: t("Если получателя нет на месте", "If the recipient is out", "Se il destinatario non c'è"),
      text: t("Мы свяжемся с вами и договоримся о повторной доставке или о том, кому оставить цветы.", "We contact you to arrange a second delivery or where to leave the flowers.", "Ti contattiamo per concordare una nuova consegna o dove lasciare i fiori.")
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
              <p className="mt-3 text-sm leading-7 text-graphite">{zone.towns.map((town) => text(town.label, locale)).join(", ")}</p>
              {zone.manualQuote ? <p className="mt-3 text-sm text-toile">{t("Стоимость рассчитываем индивидуально.", "The fee is quoted individually.", "Il costo è calcolato su richiesta.")}</p> : null}
            </article>
          ))}
        </div>
        <h2 data-reveal="lines" className="section-title mt-16 md:mt-24">{t("Полезно знать", "Good to know", "Buono a sapersi")}</h2>
        <dl className="mt-8 grid gap-x-10 gap-y-8 md:mt-12 md:grid-cols-2">
          {goodToKnow.map((item) => (
            <div key={item.title} className="border-t border-[var(--border)] pt-5">
              <dt className="text-lg font-medium text-ink">{item.title}</dt>
              <dd className="mt-2 max-w-[52ch] leading-7 text-graphite [text-wrap:pretty]">{item.text}</dd>
            </div>
          ))}
        </dl>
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
