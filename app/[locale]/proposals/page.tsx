import { setRequestLocale } from "next-intl/server";
import { ServicePage } from "@/components/services/service-page";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "proposals", "/proposals", { image: photos.services["marriage-proposals"].src });
}

export default async function ProposalsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <ServicePage
      locale={locale}
      photo={photos.services["marriage-proposals"]}
      href="/proposals"
      title={locale === "ru" ? "Предложения руки и сердца" : locale === "it" ? "Proposte di matrimonio" : "Marriage proposals"}
      body={locale === "ru" ? "Цветочное оформление романтических локаций, лодок и вилл для самого важного вопроса в вашей жизни." : locale === "it" ? "Allestimenti floreali per location romantiche, barche e ville, pensati per le vostre dichiarazioni più importanti." : "Floral styling for romantic locations, boats and villas for the question that matters most."}
      cta={locale === "ru" ? "Спланировать предложение" : locale === "it" ? "Organizza la tua proposta" : "Plan your proposal"}
      steps={[
        { title: locale === "ru" ? "Расскажите о плане" : locale === "it" ? "Raccontaci il tuo piano" : "Tell us your plan", text: locale === "ru" ? "Где и когда: лодка, вилла, терраса с видом на озеро. Можно написать нам заранее и без подробностей." : locale === "it" ? "Dove e quando: una barca, una villa, una terrazza sul lago. Puoi scriverci in anticipo, anche senza dettagli." : "Where and when: a boat, a villa, a terrace over the lake. You can write to us early, even without details." },
        { title: locale === "ru" ? "Предлагаем оформление" : locale === "it" ? "Proponiamo l'allestimento" : "We suggest the styling", text: locale === "ru" ? "Цветы и декор под место, сезон и ваш бюджет." : locale === "it" ? "Fiori e decorazioni adatti al luogo, alla stagione e al tuo budget." : "Flowers and decor to suit the place, the season and your budget." },
        { title: locale === "ru" ? "Всё готово к моменту" : locale === "it" ? "Tutto pronto per il momento" : "Ready for the moment", text: locale === "ru" ? "Детали подтверждаем в WhatsApp, и к назначенному времени всё готово." : locale === "it" ? "Confermiamo i dettagli su WhatsApp e tutto è pronto all'ora stabilita." : "We confirm the details on WhatsApp, and everything is ready at the agreed time." }
      ]}
    />
  );
}
