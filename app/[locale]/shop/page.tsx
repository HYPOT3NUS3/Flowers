import { getTranslations, setRequestLocale } from "next-intl/server";
import { ShopCatalogue } from "@/components/shop/shop-catalogue";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "shop", "/shop");
}

export default async function ShopPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "shop" });

  return (
    <>
      <section className="container-shell pt-10 md:pt-16">
        <h1 data-enter className="page-title">{t("title")}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-graphite md:text-lg">{t("intro")}</p>
      </section>
      <ShopCatalogue locale={locale} />
    </>
  );
}
