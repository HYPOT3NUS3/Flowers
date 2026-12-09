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
      body={locale === "ru" ? "Создаём индивидуальное флористическое оформление свадеб, вдохновлённое красотой озера Комо, атмосферой вашей локации и вашей историей любви.\n\nОт камерных церемоний до роскошных торжеств: букеты невесты, свадебные арки, цветочные композиции, оформление банкетных столов, приветственных зон, вилл и лодок.\n\nПродумываем каждую деталь, чтобы цветы стали гармоничной частью вашего особенного дня." : locale === "it" ? "Creiamo allestimenti floreali su misura per matrimoni, ispirati alla bellezza del Lago di Como, all'atmosfera della vostra location e alla vostra storia d'amore.\n\nDalle cerimonie intime alle celebrazioni più sontuose: bouquet da sposa, archi nuziali, composizioni floreali, decorazioni per i tavoli del banchetto, welcome area, ville e barche.\n\nCuriamo ogni dettaglio perché i fiori diventino parte armoniosa del vostro giorno speciale." : "We create bespoke wedding floral design inspired by the beauty of Lake Como, the atmosphere of your venue and your love story.\n\nFrom intimate ceremonies to lavish celebrations: bridal bouquets, wedding arches, floral compositions, banquet table decor, welcome areas, villas and boats.\n\nWe think through every detail so that the flowers become a harmonious part of your special day."}
      cta={locale === "ru" ? "Обсудить свадьбу" : locale === "it" ? "Parliamo del vostro matrimonio" : "Discuss your wedding"}
      steps={[
        { title: locale === "ru" ? "Знакомимся и обсуждаем ваши пожелания" : locale === "it" ? "Ci conosciamo e ascoltiamo i vostri desideri" : "We get to know you and your wishes", text: locale === "ru" ? "Расскажите о предстоящей свадьбе, укажите дату, место проведения, количество гостей и стиль, который вам близок. Поделитесь идеями и вдохновляющими референсами." : locale === "it" ? "Raccontateci del vostro matrimonio: data, luogo, numero di ospiti e lo stile che amate. Condividete idee e riferimenti che vi ispirano." : "Tell us about your wedding: the date, the venue, the number of guests and the style you love. Share your ideas and inspiring references." },
        { title: locale === "ru" ? "Разрабатываем концепцию оформления" : locale === "it" ? "Sviluppiamo il concept dell'allestimento" : "We develop the design concept", text: locale === "ru" ? "Создаём индивидуальную флористическую концепцию, подбираем цветовую палитру, сезонные цветы и декоративные элементы с учётом особенностей локации и вашего бюджета." : locale === "it" ? "Creiamo un concept floreale su misura, scegliendo la palette di colori, i fiori di stagione e gli elementi decorativi in base alle caratteristiche della location e al vostro budget." : "We create a bespoke floral concept and choose the colour palette, seasonal flowers and decorative elements to suit your venue and your budget." },
        { title: locale === "ru" ? "Воплощаем концепцию в жизнь" : locale === "it" ? "Realizziamo il concept" : "We bring the concept to life", text: locale === "ru" ? "Согласовываем финальные детали, организуем подготовку, доставку и оформление свадебного пространства. Заботимся о каждой детали, чтобы в этот особенный день вы могли наслаждаться моментом." : locale === "it" ? "Concordiamo gli ultimi dettagli e organizziamo preparazione, consegna e allestimento degli spazi nuziali. Ci occupiamo di ogni dettaglio, così in questo giorno speciale potrete godervi il momento." : "We agree the final details and organise the preparation, delivery and styling of your wedding space. We look after every detail so that on this special day you can simply enjoy the moment." }
      ]}
    />
  );
}
