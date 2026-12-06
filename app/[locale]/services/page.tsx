import { setRequestLocale } from "next-intl/server";
import { ServicePage } from "@/components/services/service-page";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "services", "/services", { image: photos.services["premium-collections"].src });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <ServicePage
      locale={locale}
      photo={photos.services["premium-collections"]}
      href="/services"
      title={locale === "ru" ? "Услуги студии" : locale === "it" ? "Servizi dello studio" : "Studio services"}
      body={locale === "ru" ? "Коллекции, свадьбы, предложения, мероприятия и мастер-классы объединены общей эстетикой Flowers Boutique." : locale === "it" ? "Collezioni, matrimoni, proposte, eventi e workshop condividono l'estetica Flowers Boutique." : "Collections, weddings, proposals, events and workshops share the Flowers Boutique aesthetic."}
      cta={locale === "ru" ? "Обсудить ваш повод" : locale === "it" ? "Raccontaci la tua occasione" : "Tell us your occasion"}
    />
  );
}
