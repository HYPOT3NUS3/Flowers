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
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  return (
    <ServicePage
      locale={locale}
      photo={photos.services["marriage-proposals"]}
      href="/proposals"
      title={t("Предложение руки и сердца", "Marriage proposal", "Proposta di matrimonio")}
      body={t(
        "Создаём романтическое флористическое оформление для одного из самых трогательных моментов вашей жизни: изысканные цветочные композиции на борту лодки, индивидуальный декор на исторических виллах или на небольших террасах с видом на озеро Комо. Каждая деталь продумана, чтобы этот особенный день стал частью вашей красивой истории любви.",
        "We create romantic floral styling for one of the most touching moments of your life: exquisite flower arrangements on board a boat, bespoke decor at historic villas or on small terraces overlooking Lake Como. Every detail is thought through, so that this special day becomes part of your beautiful love story.",
        "Creiamo allestimenti floreali romantici per uno dei momenti più emozionanti della vostra vita: raffinate composizioni floreali a bordo di una barca, decorazioni su misura in ville storiche o su piccole terrazze con vista sul Lago di Como. Ogni dettaglio è pensato perché questo giorno speciale diventi parte della vostra bella storia d'amore."
      )}
      cta={locale === "ru" ? "Спланировать предложение" : locale === "it" ? "Organizza la tua proposta" : "Plan your proposal"}
      steps={[
        {
          title: t("Обсуждаем ваше событие", "We discuss your event", "Parliamo del tuo evento"),
          text: t(
            "Укажите желаемую дату, место проведения и поделитесь своими пожеланиями. Мы поможем определиться с деталями, даже если у вас пока нет готовой концепции.",
            "Tell us the date and place you have in mind and share your wishes. We will help you settle the details, even if you don't have a ready concept yet.",
            "Indicaci la data e il luogo che desideri e raccontaci i tuoi desideri. Ti aiuteremo a definire i dettagli, anche se non hai ancora un'idea precisa."
          )
        },
        {
          title: t("Создаём индивидуальную концепцию", "We create a concept for you", "Creiamo un progetto su misura"),
          text: t(
            "Предлагаем флористическое оформление и декор с учётом особенностей локации, сезона, ваших предпочтений и бюджета.",
            "We suggest floral styling and decor to suit the location, the season, your preferences and your budget.",
            "Proponiamo allestimento floreale e decorazioni in base al luogo, alla stagione, alle tue preferenze e al tuo budget."
          )
        },
        {
          title: t("Воплощаем вашу идею", "We bring your idea to life", "Realizziamo la tua idea"),
          text: t(
            "Согласовываем все детали в WhatsApp, организуем доставку и оформление к назначенному времени. Вам остаётся наслаждаться особенным моментом.",
            "We agree every detail on WhatsApp and arrange delivery and styling for the agreed time. All that is left for you is to enjoy the special moment.",
            "Concordiamo ogni dettaglio su WhatsApp e organizziamo consegna e allestimento per l'ora stabilita. A te resta solo da goderti questo momento speciale."
          )
        }
      ]}
    />
  );
}
