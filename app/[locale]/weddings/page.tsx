import { setRequestLocale } from "next-intl/server";
import { ServicePage } from "@/components/services/service-page";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "weddings", "/weddings", { image: photos.weddings.src });
}

export default async function WeddingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <ServicePage
      locale={locale}
      photo={photos.weddings}
      href="/weddings"
      reviewsPage="weddings"
      form="wedding"
      title={locale === "ru" ? "Свадьбы на озере Комо" : locale === "it" ? "Matrimoni sul Lago di Como" : "Lake Como weddings"}
      body={locale === "ru" ? "От камерных церемоний до больших торжеств. Букет невесты, свадебные арки, декор столов, велкам-зон, оформление лодок и вилл. Воплотим в цветах всё, что вы задумали для своего дня." : locale === "it" ? "Dalle cerimonie intime alle grandi celebrazioni. Bouquet da sposa, archi nuziali, decorazioni per tavoli e welcome zone, allestimenti per barche e ville. Trasformiamo in fiori ciò che immaginate per il vostro giorno." : "From intimate ceremonies to grand celebrations. Bridal bouquets, wedding arches, table decor, welcome areas, boats and villas. Whatever you imagine for your day, we create it in flowers."}
      cta={locale === "ru" ? "Обсудить свадьбу" : locale === "it" ? "Parliamo del vostro matrimonio" : "Discuss your wedding"}
      steps={[
        { title: locale === "ru" ? "Расскажите о вашем дне" : locale === "it" ? "Raccontateci il vostro giorno" : "Tell us about your day", text: locale === "ru" ? "Дата, место (вилла, лодка, церковь), число гостей и стиль, который вам близок." : locale === "it" ? "La data, il luogo (villa, barca, chiesa), il numero di ospiti e lo stile che amate." : "The date, the place (villa, boat, church), the number of guests and the style you like." },
        { title: locale === "ru" ? "Подбираем цветы и бюджет" : locale === "it" ? "Scegliamo fiori e budget" : "We plan the flowers and budget", text: locale === "ru" ? "Предлагаем палитру и цветы, которые будут в сезоне к вашей дате, в рамках бюджета." : locale === "it" ? "Proponiamo una palette e i fiori di stagione per la vostra data, nel vostro budget." : "We suggest a palette and the flowers in season for your date, within your budget." },
        { title: locale === "ru" ? "Согласуем детали и оформляем" : locale === "it" ? "Concordiamo i dettagli e allestiamo" : "We agree the details and decorate", text: locale === "ru" ? "Все детали подтверждаем в WhatsApp и готовим цветы к вашему дню." : locale === "it" ? "Confermiamo ogni dettaglio su WhatsApp e prepariamo i fiori per il vostro giorno." : "We confirm every detail on WhatsApp and prepare the flowers for your day." }
      ]}
    />
  );
}
