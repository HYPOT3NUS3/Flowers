import { Reviews } from "@/components/trust/reviews";
import Link from "next/link";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/shop/product-card";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { EventCard } from "@/components/events/event-card";
import { HeroTitle } from "@/components/ui/hero-title";
import { ServiceTiles } from "@/components/services/service-tiles";
import { products } from "@/content/products/products";
import { archivedEvents, upcomingEvents } from "@/content/events/events";
import { photos } from "@/content/photos";
import { homeCopy, siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { jsonLd } from "@/lib/seo/json-ld";
import { pageMetadata, siteUrl } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "home", "");
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const events = upcomingEvents().slice(0, 3);
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const shopLabel = pick("Смотреть коллекции", "View collections", "Scopri le collezioni");

  // Who the studio is, for search engines, with the opening hours shown in the footer.
  const florist = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: siteSettings.brandName,
    url: `${siteUrl}/${locale}`,
    image: new URL(photos.hero.src, siteUrl).href,
    logo: new URL(siteSettings.logo, siteUrl).href,
    telephone: siteSettings.telephone,
    areaServed: ["Como", "Lake Como"],
    address: { "@type": "PostalAddress", addressRegion: "Lombardia", addressCountry: "IT" },
    ...(siteSettings.openingHoursSchema ? { openingHours: siteSettings.openingHoursSchema } : {}),
    sameAs: [siteSettings.instagramUrl]
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(florist) }} />
      {/* 1. Hero: the villa terrace above the lake. Phones: the photograph fills the first screen, the
          two-line headline sits in its sky to the right of the stone column, the buttons sit on the
          flowers at the bottom. From tablet up: copy beside the photograph, which bleeds to the edge. */}
      <section className="home-hero hero-sky relative isolate flex flex-col md:grid md:min-h-[min(calc(100svh-6.75rem),900px)] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div data-enter className="hero-photo relative overflow-hidden md:col-start-2 md:row-start-1">
          <Image
            src={photos.hero.src}
            alt={text(photos.hero.alt, locale)}
            fill
            priority
            quality={85}
            sizes="(max-width: 767px) 100vw, (max-width: 1023px) 80vw, 53vw"
            className="object-cover"
            style={{ objectPosition: photos.hero.focus.hero }}
          />
        </div>
        <div className="hero-copy relative z-10 flex flex-1 flex-col text-ink md:col-start-1 md:row-start-1 md:justify-center md:py-16 md:pr-12">
          <div className="hero-sky-text">
            <HeroTitle text={text(homeCopy.heroTitle, locale)} accent={pick("озере Комо", "Lake Como", "Lago di Como")} breakBeforeAccent className="editorial-title hero-title max-w-[11ch] max-md:max-w-none" />
            <p data-enter className="hero-lede mt-3 max-w-md text-base leading-7 text-graphite md:mt-8 md:text-lg">{text(homeCopy.heroText, locale)}</p>
          </div>
          <div data-enter className="hero-actions mt-5 grid gap-2.5 sm:flex sm:flex-wrap md:mt-8">
            <Link href={`/${locale}/shop`} className="button-primary">{shopLabel}</Link>
            <Link href={`/${locale}/contact?service=bespoke`} className="button-secondary !bg-porcelain">
              {pick("Букет под ваш бюджет", "A bouquet to your budget", "Un bouquet per il tuo budget")}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Signature collection: the bouquets come first. */}
      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 data-reveal="lines" className="section-title max-w-[20ch]">
                {pick("Искусство флористики для событий, которые остаются в сердце.", "The art of floristry for moments that stay in the heart.", "L'arte floreale per momenti che restano nel cuore.")}
              </h2>
              <p className="mt-4 max-w-xl text-graphite">{t("signatureText")}</p>
            </div>
            <Link href={`/${locale}/shop`} className="text-link shrink-0 self-start md:self-auto">{shopLabel}</Link>
          </div>
          <div data-reveal="stagger" className="product-grid product-grid-four mt-8 text-left md:mt-12">
            {featured.map((product) => <ProductCard key={product.id} product={product} locale={locale} />)}
          </div>
        </div>
      </section>

      {/* 3. What the studio does: one photograph tile per service. */}
      <section className="container-shell section-pad">
        <h2 data-reveal="lines" className="section-title max-w-[18ch]">{t("servicesLabel")}</h2>
        <div className="mt-8 md:mt-12">
          <ServiceTiles locale={locale} heroPhoto={photos.hero.src} />
        </div>
      </section>

      {/* 4. Weddings: the page's one scroll moment (the photo drifts inside its half). */}
      <section className="on-dark grid bg-[var(--toile-deep)] text-porcelain md:grid-cols-2">
        <div className="relative min-h-[62svh] overflow-hidden md:min-h-[760px]">
          <div data-parallax className="absolute inset-0 will-change-transform">
            <Image src={photos.homeBand.src} alt={text(photos.homeBand.alt, locale)} fill sizes="(max-width: 767px) 160vw, 70vw" className="object-cover max-md:!w-[146%] max-md:!max-w-none" style={{ objectPosition: photos.homeBand.focus.band }} />
          </div>
        </div>
        <div className="flex flex-col justify-center px-4 py-14 md:px-16 md:py-20 lg:px-24">
          <h2 data-reveal="lines" className="section-title max-w-[12ch] !text-porcelain">{t("weddingTitle")}</h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-[rgba(253,251,246,0.82)]">{t("weddingText")}</p>
          <Link href={`/${locale}/weddings`} className="button-secondary button-on-dark mt-8 self-start">
            {t("weddingCta")}
          </Link>
        </div>
      </section>

      {/* 5. Studio: a large photograph beside the philosophy, set like a magazine page. */}
      <section className="section-pad">
        <div className="container-shell grid items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-16">
          <div data-reveal="image" className="photo-frame relative aspect-[4/5] overflow-hidden rounded-[0.6rem]">
            <Image src={photos.studio.src} alt={text(photos.studio.alt, locale)} fill sizes="(max-width: 767px) 100vw, 56vw" className="object-cover" style={{ objectPosition: photos.studio.focus.band }} />
          </div>
          <div>
            <h2 data-reveal="lines" className="section-title">{t("philosophyLabel")}</h2>
            <p className="editorial-note mt-6">{text(homeCopy.philosophy, locale).split("\n\n")[0]}</p>
            <Link href={`/${locale}/about`} className="text-link mt-6">{pick("О студии", "About the studio", "Chi siamo")}</Link>
          </div>
        </div>
      </section>

      {/* Client reviews (hidden until there are some). */}
      <Reviews locale={locale} page="home" />

      {/* 6. Bespoke enquiry. */}
      <section className="bespoke-band section-pad">
        <div className="container-shell grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16 md:items-start">
          <h2 data-reveal="lines" className="section-title max-w-[14ch]">{t("bespokeTitle")}</h2>
          <EnquiryForm locale={locale} />
        </div>
      </section>

      {events.length > 0 && (
        <section className="container-shell section-pad">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 data-reveal="lines" className="section-title">{t("eventsTitle")}</h2>
            {archivedEvents().length > 0 ? (
              <Link href={`/${locale}/events/archive`} className="text-link">
                {pick("Как это было", "Past events", "Eventi passati")}
              </Link>
            ) : null}
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {events.map((event) => <EventCard key={event.id} event={event} locale={locale} />)}
          </div>
        </section>
      )}

      <section className="border-t border-[var(--border)] bg-porcelain py-14 md:py-20">
        <div className="container-shell grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-16">
          <h2 data-reveal="lines" className="section-title">{t("deliveryTitle")}</h2>
          <div>
            <p className="max-w-[62ch] text-lg leading-8 text-graphite [text-wrap:pretty]">{t("deliveryText")}</p>
            <Link href={`/${locale}/delivery`} className="text-link mt-6 inline-flex">
              {pick("Условия доставки", "Delivery details", "Dettagli consegna")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
