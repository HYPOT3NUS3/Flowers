import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { homeCopy, services, siteSettings } from "@/content/site";
import { aboutContent } from "@/content/about";
import { photos } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { pageMetadata } from "@/lib/seo/page-metadata";

// The florist at work: the home page already uses the studio portrait, so About shows a different photo.
const aboutPhoto = photos.services["events-workshops"];

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "about", "/about", { image: aboutPhoto.src });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const about = aboutContent;
  const story = about.story.map((paragraph) => text(paragraph, locale)).filter(Boolean);
  const studio = text(about.studio, locale);
  const location = text(about.location, locale);
  const floristRole = text(about.floristRole, locale);
  const facts = about.facts.map((fact) => ({ value: fact.value, label: text(fact.label, locale) })).filter((fact) => fact.value && fact.label);
  const hasStory = Boolean(about.floristName || story.length || studio || facts.length);

  // Only facts the site already states elsewhere (footer hours, delivery area, how an order works).
  const practical: [string, string][] = [
    [t("Часы работы", "Opening hours", "Orari"), text(siteSettings.openingHours, locale)],
    [t("Доставка", "Delivery", "Consegna"), text(siteSettings.announcement, locale)],
    [t("Заказ", "Ordering", "Ordini"), t("На сайте или в WhatsApp. Цветы, цену и время подтверждаем лично.", "On this site or on WhatsApp. We confirm the flowers, price and time personally.", "Sul sito o su WhatsApp. Confermiamo di persona fiori, prezzo e orario.")]
  ];

  return (
    <>
      {/* Who the studio is, beside the florist at work. The philosophy itself is on the home page. */}
      <section className="container-shell pb-14 pt-10 md:pb-20 md:pt-16">
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16">
          <div>
            <p className="label text-toile">Flowers Boutique · {t("Озеро Комо", "Lake Como", "Lago di Como")}</p>
            <h1 data-enter className="page-title mt-4 max-w-[12ch]">{t("О студии", "About the studio", "Chi siamo")}</h1>
            <p className="mt-6 max-w-[46ch] text-lg leading-8 text-graphite [text-wrap:pretty]">
              {t(
                "Flowers Boutique — цветочная студия на озере Комо. Мы собираем авторские букеты, корзины и композиции, оформляем свадьбы и предложения руки и сердца, проводим мастер-классы.",
                "Flowers Boutique is a floral studio on Lake Como. We make signature bouquets, baskets and arrangements, decorate weddings and marriage proposals, and hold workshops.",
                "Flowers Boutique è uno studio floreale sul Lago di Como. Creiamo bouquet d'autore, ceste e composizioni, decoriamo matrimoni e proposte di matrimonio e teniamo workshop."
              )}
            </p>
            <dl className="mt-8 grid gap-4 border-t border-[var(--border)] pt-6 text-sm leading-6 sm:grid-cols-[auto_1fr] sm:gap-x-8">
              {practical.map(([term, detail]) => (
                <div key={term} className="sm:contents">
                  <dt className="font-medium text-ink">{term}</dt>
                  <dd className="text-graphite">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="editorial-note mt-8">{text(homeCopy.mission, locale)}</p>
            <div className="mt-8 grid gap-2.5 sm:flex sm:flex-wrap">
              <Link href={`/${locale}/shop`} className="button-primary">{t("Смотреть коллекции", "View collections", "Scopri le collezioni")}</Link>
              <Link href={`/${locale}/contact`} className="button-secondary">{t("Связаться со студией", "Contact the studio", "Contatta lo studio")}</Link>
            </div>
          </div>
          <div data-enter className="photo-frame relative order-first aspect-[4/5] overflow-hidden rounded-[0.6rem] md:order-none">
            <Image src={aboutPhoto.src} alt={text(aboutPhoto.alt, locale)} fill priority sizes="(max-width: 767px) 100vw, 56vw" className="object-cover" style={{ objectPosition: aboutPhoto.focus.tile }} />
          </div>
        </div>
      </section>

      {/* The florist, the studio and a few real numbers, from content/about.ts. Hidden until filled in. */}
      {hasStory ? (
        <section className="border-t border-[var(--border)]">
          <div className="container-shell section-pad grid gap-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-16">
            <div>
              <p className="label text-toile">{t("Флорист", "The florist", "La fiorista")}</p>
              {about.floristName ? <h2 data-reveal="lines" className="section-title mt-4">{about.floristName}</h2> : null}
              {floristRole ? <p className="mt-3 text-graphite">{floristRole}</p> : null}
              {location ? <p className="mt-6 text-sm uppercase tracking-[0.1em] text-toile">{location}</p> : null}
            </div>
            <div className="grid gap-5 text-lg leading-8 text-graphite">
              {story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {studio ? (
                <div className="border-t border-[var(--border)] pt-6">
                  <h3 className="text-sm font-medium uppercase tracking-[0.12em] text-toile">{t("Студия", "The studio", "Lo studio")}</h3>
                  <p className="mt-2">{studio}</p>
                </div>
              ) : null}
            </div>
          </div>
          {facts.length ? (
            <div className="container-shell pb-14 md:pb-20">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-[var(--border)] pt-8 md:grid-cols-4">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="sr-only">{fact.label}</dt>
                    <dd className="font-serif text-4xl tabular-nums text-ink md:text-5xl">{fact.value}</dd>
                    <dd className="mt-2 text-sm text-graphite">{fact.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </section>
      ) : null}

      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title max-w-[18ch]">{t("Что мы делаем", "What we do", "Cosa facciamo")}</h2>
          {/* Plain links: the photo tiles are on the home page. */}
          <ul className="mt-8 border-b border-[var(--border)] md:mt-12">
            {services.map((service) => (
              <li key={service.slug} className="border-t border-[var(--border)]">
                <Link href={`/${locale}${service.href}`} className="group grid gap-1 py-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_auto] md:items-baseline md:gap-8 md:py-6">
                  <span className="font-serif text-2xl font-medium leading-tight text-ink">{text(service.title, locale)}</span>
                  <span className="text-sm leading-6 text-graphite [text-wrap:pretty]">{text(service.body, locale)}</span>
                  <ArrowUpRight aria-hidden="true" size={20} strokeWidth={1.5} className="tile-arrow hidden text-toile md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
