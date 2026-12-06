"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { siteSettings } from "@/content/site";
import { isLocale, Locale } from "@/lib/localization/config";

/** Shown inside the site's header and footer when a page breaks: try again, or write to the studio. */
export default function LocaleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ locale?: string }>();
  const locale: Locale = isLocale(params.locale ?? "") ? (params.locale as Locale) : "en";
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-shell grid min-h-[70svh] place-items-center py-16 text-center">
      <div role="alert" className="max-w-xl">
        <h1 className="page-title">{pick("Страница не загрузилась", "This page did not load", "La pagina non si è caricata")}</h1>
        <p className="mt-5 leading-7 text-graphite">
          {pick("Ваша корзина сохранена. Попробуйте ещё раз или напишите нам в WhatsApp.", "Your bag is safe. Try again, or message us on WhatsApp.", "Il tuo carrello è salvo. Riprova o scrivici su WhatsApp.")}
        </p>
        <div className="mt-8 grid gap-2.5 sm:flex sm:justify-center">
          <button type="button" className="button-primary" onClick={reset}>{pick("Попробовать ещё раз", "Try again", "Riprova")}</button>
          <a href={siteSettings.whatsapp} target="_blank" rel="noreferrer" className="button-secondary">WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
