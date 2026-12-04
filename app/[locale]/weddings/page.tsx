import { ServicePage } from "@/components/services/service-page";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";

export default async function WeddingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return (
    <ServicePage
      locale={locale}
      photo={photos.weddings}
      href="/weddings"
      label={locale === "ru" ? "Свадьбы" : locale === "it" ? "Matrimoni" : "Weddings"}
      title={locale === "ru" ? "Свадьбы на озере Комо" : locale === "it" ? "Matrimoni sul Lago di Como" : "Lake Como weddings"}
      body={locale === "ru" ? "От камерных церемоний до больших торжеств. Букет невесты, свадебные арки, декор столов, велкам-зон, оформление лодок и вилл. Воплотим в цветах всё, что вы задумали для своего дня." : locale === "it" ? "Dalle cerimonie intime alle grandi celebrazioni. Bouquet da sposa, archi nuziali, decorazioni per tavoli e welcome zone, allestimenti per barche e ville. Trasformiamo in fiori ciò che immaginate per il vostro giorno." : "From intimate ceremonies to grand celebrations. Bridal bouquets, wedding arches, table decor, welcome areas, boats and villas. Whatever you imagine for your day, we create it in flowers."}
    />
  );
}
