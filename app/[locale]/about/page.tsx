import Link from "next/link";
import Image from "next/image";
import { ServiceTiles } from "@/components/services/service-tiles";
import { homeCopy } from "@/content/site";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "about", "/about", { image: photos.studio.src });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

  return (
    <>
      {/* The studio photograph beside the philosophy, then what the studio does. */}
      <section className="container-shell pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16">
          <div>
            <p className="label text-toile">Flowers Boutique · {t("Озеро Комо", "Lake Como", "Lago di Como")}</p>
            <h1 data-enter className="page-title mt-4 max-w-[12ch]">{t("О студии", "About the studio", "Chi siamo")}</h1>
            <p className="editorial-note mt-6 max-w-[32ch]">{text(homeCopy.philosophy, locale)}</p>
            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <h2 className="text-sm font-medium uppercase tracking-[0.12em] text-toile">{t("Наша миссия", "Our mission", "La nostra missione")}</h2>
              <p className="mt-2 text-lg leading-8 text-graphite">{text(homeCopy.mission, locale)}</p>
            </div>
            <div className="mt-8 grid gap-2.5 sm:flex sm:flex-wrap">
              <Link href={`/${locale}/shop`} className="button-primary">{t("Смотреть коллекции", "View collections", "Scopri le collezioni")}</Link>
              <Link href={`/${locale}/contact`} className="button-secondary">{t("Связаться со студией", "Contact the studio", "Contatta lo studio")}</Link>
            </div>
          </div>
          <div data-enter className="photo-frame relative order-first aspect-[4/5] overflow-hidden rounded-[0.6rem] md:order-none">
            <Image src={photos.studio.src} alt={text(photos.studio.alt, locale)} fill priority sizes="(max-width: 767px) 100vw, 56vw" className="object-cover" style={{ objectPosition: photos.studio.focus.band }} />
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title max-w-[18ch]">{t("Что мы делаем", "What we do", "Cosa facciamo")}</h2>
          <div className="mt-8 md:mt-12">
            <ServiceTiles locale={locale} />
          </div>
        </div>
      </section>
    </>
  );
}
