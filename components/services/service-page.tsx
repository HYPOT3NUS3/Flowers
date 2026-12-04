import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { HeroTitle } from "@/components/motion/hero-title";
import { ServiceTiles } from "@/components/services/service-tiles";
import type { Photo } from "@/content/photos";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

export function ServicePage({
  locale,
  title,
  label,
  body,
  photo,
  href
}: {
  locale: Locale;
  title: string;
  label: string;
  body: string;
  /** Hero photograph from content/photos.ts. */
  photo: Photo;
  /** This page's path (e.g. "/weddings"), so its own tile is marked current. */
  href?: string;
}) {
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

  return (
    <>
      {/* Hero: phones show the whole photograph, then the copy, so nothing covers faces.
          From tablet up: the same two columns as the home page. */}
      <section className="home-hero relative isolate flex flex-col md:grid md:min-h-[min(calc(100svh-6.75rem),820px)] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div data-enter className="hero-photo relative aspect-[var(--ratio)] overflow-hidden md:col-start-2 md:row-start-1 md:aspect-auto" style={{ "--ratio": `${photo.width} / ${photo.height}` } as CSSProperties}>
          <Image src={photo.src} alt={text(photo.alt, locale)} fill priority quality={85} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 80vw, 53vw" className="object-cover" style={{ objectPosition: photo.focus.hero }} />
        </div>
        <div className="hero-copy flex flex-col justify-center px-4 py-8 text-ink md:col-start-1 md:row-start-1 md:py-16 md:pr-12">
          <HeroTitle text={title} accent="" className="page-title hero-title max-w-[12ch] break-words md:max-lg:!text-[2.25rem]" />
          <div data-enter className="mt-6 max-w-md">
            <p className="text-base leading-7 text-graphite md:text-lg">{body}</p>
            <Link href={`/${locale}/contact${href ? `?service=${href.slice(1)}` : ""}`} className="button-primary mt-6 w-full sm:w-auto">
              {t("Отправить запрос", "Send enquiry", "Invia una richiesta")}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title">{t("Что ещё делает студия", "More from the studio", "Gli altri servizi dello studio")}</h2>
          <div className="mt-8 md:mt-12">
            <ServiceTiles locale={locale} current={href} />
          </div>
        </div>
      </section>

      <section className="container-shell section-pad">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <h2 data-reveal="lines" className="section-title max-w-[12ch]">{t("Обсудить проект", "Discuss the project", "Parliamo del progetto")}</h2>
          <EnquiryForm locale={locale} subject={title} />
        </div>
      </section>
    </>
  );
}
