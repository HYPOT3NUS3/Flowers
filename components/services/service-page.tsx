import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Reviews } from "@/components/trust/reviews";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { HeroTitle } from "@/components/ui/hero-title";
import { ServiceTiles } from "@/components/services/service-tiles";
import type { Photo } from "@/content/photos";
import { siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

/** One step of "How we work": a short title and one sentence. */
export type ServiceStep = { title: string; text: string };

export function ServicePage({
  locale,
  title,
  body,
  photo,
  href,
  cta,
  steps,
  reviewsPage,
  form = "short"
}: {
  locale: Locale;
  title: string;
  body: string;
  /** Hero photograph from content/photos.ts. */
  photo: Photo;
  /** This page's path (e.g. "/weddings"), so its own tile is marked current. */
  href?: string;
  /** The page's own call to action, e.g. "Discuss your wedding". */
  cta?: string;
  /** "How we work" steps. Defaults to the general order flow. */
  steps?: ServiceStep[];
  /** Show client reviews for this page (hidden while there are none). */
  reviewsPage?: "weddings";
  /** Which questions the enquiry form asks. */
  form?: "short" | "wedding";
}) {
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const formId = "service-enquiry";
  const flow: ServiceStep[] = steps ?? [
    {
      title: t("Расскажите, что задумали", "Tell us what you have in mind", "Raccontaci la tua idea"),
      text: t("Повод, дата, место и примерный бюджет: в WhatsApp или через форму ниже.", "The occasion, date, place and a rough budget: on WhatsApp or through the form below.", "Occasione, data, luogo e budget indicativo: su WhatsApp o con il modulo qui sotto.")
    },
    {
      title: t("Подбираем цветы", "We choose the flowers", "Scegliamo i fiori"),
      text: t("Предлагаем стиль и цветы, которые есть в этот сезон, под ваш бюджет.", "We suggest a style and the flowers in season, to your budget.", "Proponiamo uno stile e i fiori di stagione, secondo il tuo budget.")
    },
    {
      title: t("Подтверждаем и готовим", "We confirm and prepare", "Confermiamo e prepariamo"),
      text: t("Когда детали согласованы, мы готовим всё к вашей дате.", "Once the details are agreed, we prepare everything for your date.", "Quando i dettagli sono concordati, prepariamo tutto per la tua data.")
    }
  ];

  return (
    <>
      {/* Hero: phones show the whole photograph, then the copy, so nothing covers faces.
          From tablet up: the same two columns as the home page. */}
      <section className="home-hero relative isolate flex flex-col md:grid md:min-h-[min(calc(100svh-6.75rem),820px)] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div data-enter className="hero-photo relative aspect-[var(--ratio)] overflow-hidden md:col-start-2 md:row-start-1 md:aspect-auto" style={{ "--ratio": `${photo.width} / ${photo.height}` } as CSSProperties}>
          <Image src={photo.src} alt={text(photo.alt, locale)} fill priority quality={85} sizes="(max-width: 767px) 100vw, (max-width: 1023px) 80vw, 53vw" className="object-cover" style={{ objectPosition: photo.focus.hero }} />
        </div>
        <div className="hero-copy flex flex-col justify-center px-4 py-8 text-ink md:col-start-1 md:row-start-1 md:py-16 md:pr-12">
          <HeroTitle text={title} className="page-title hero-title max-w-[12ch] break-words md:max-lg:!text-[2.25rem]" />
          <div data-enter className="mt-6 max-w-md">
            <div className="space-y-4 text-base leading-7 text-graphite md:text-lg">
              {body.split("\n\n").map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <Link href={`#${formId}`} className="button-primary mt-6 w-full sm:w-auto">
              {cta ?? t("Отправить запрос", "Send a request", "Invia una richiesta")}
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title">{t("Как мы работаем", "How we work", "Come lavoriamo")}</h2>
          <ol className="service-steps mt-8 grid gap-8 md:mt-12 md:grid-cols-3 md:gap-10">
            {flow.map((step, index) => (
              <li key={step.title} className="border-t border-[var(--border)] pt-5">
                <span aria-hidden="true" className="service-step-number">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-medium text-ink">{step.title}</h3>
                <p className="mt-2 max-w-[38ch] leading-7 text-graphite [text-wrap:pretty]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id={formId} className="container-shell section-pad scroll-mt-28">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <h2 data-reveal="lines" className="section-title max-w-[12ch]">{t("Обсудить проект", "Discuss the project", "Parliamo del progetto")}</h2>
            <a href={siteSettings.instagramUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-graphite underline-offset-4 hover:underline">
              <InstagramIcon size={17} />
              {t("Наши работы в Instagram", "Our work on Instagram", "I nostri lavori su Instagram")}
            </a>
          </div>
          <EnquiryForm locale={locale} subject={title} variant={form} />
        </div>
      </section>

      {reviewsPage ? <Reviews locale={locale} page={reviewsPage} /> : null}

      <section className="border-t border-[var(--border)] bg-porcelain">
        <div className="container-shell section-pad">
          <h2 data-reveal="lines" className="section-title">{t("Что ещё делает студия", "More from the studio", "Gli altri servizi dello studio")}</h2>
          <div className="mt-8 md:mt-12">
            <ServiceTiles locale={locale} current={href} heroPhoto={photo.src} />
          </div>
        </div>
      </section>
    </>
  );
}
