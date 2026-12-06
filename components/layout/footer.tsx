import Link from "next/link";
import { navItems, siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { FooterLanguages } from "@/components/layout/footer-languages";
import { text } from "@/lib/localization/strings";
import { BrandLogo } from "@/components/layout/brand-logo";

const nonBreaking = (value: string) => value.replace(/ /g, "\u00a0");

export function Footer({ locale }: { locale: Locale }) {
  const { companyName, vatNumber } = siteSettings.legal;
  // Shown only once the owner has filled in the details in content/site.ts.
  const legalLine = [companyName, vatNumber && `P.IVA ${vatNumber}`].filter(Boolean).join(" · ");
  const phoneLabel = locale === "ru" ? "Тел." : locale === "it" ? "Tel." : "Tel.";
  return (
    <footer className="site-footer">
      <div className="container-shell grid grid-cols-2 gap-x-4 gap-y-6 pb-28 pt-14 sm:gap-x-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:pb-16 lg:pt-20">
        <div className="col-span-2 lg:col-span-1">
          <div className="brand-mark text-left">
            <BrandLogo className="brand-logo-footer" />
          </div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-graphite">
            {locale === "ru"
              ? "Flowers Boutique. Авторская флористика, доставка, свадьбы, предложения и мастер-классы на озере Комо."
              : locale === "it"
                ? "Flowers Boutique. Floristica d'autore, consegne, matrimoni, proposte e workshop sul Lago di Como."
                : "Flowers Boutique. Artful floristry, delivery, weddings, proposals and workshops on Lake Como."}
          </p>
          {legalLine ? <p className="mt-3 text-xs leading-5 text-graphite">{legalLine}</p> : null}
        </div>
        <div>
          <p className="label">{locale === "ru" ? "Навигация" : locale === "it" ? "Navigazione" : "Navigation"}</p>
          <nav className="mt-3 grid gap-1 text-sm [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:[overflow-wrap:anywhere] [&_a:hover]:underline">
            {navItems.map((item) => (
              <Link key={item.href} href={`/${locale}${item.href}`}>{text(item.label, locale)}</Link>
            ))}
          </nav>
        </div>
        <div>
          <p className="label">{locale === "ru" ? "Контакты" : locale === "it" ? "Contatti" : "Contact"}</p>
          <div className="mt-3 grid content-start gap-1 text-sm text-graphite [&_a]:flex [&_a]:items-center [&_a]:min-h-11 [&_a]:[overflow-wrap:anywhere] [&_a:hover]:underline">
            {siteSettings.email ? <a href={`mailto:${siteSettings.email}`}>{siteSettings.email}</a> : null}
            <a href={siteSettings.telephoneHref} className="whitespace-nowrap">{phoneLabel}{"\u00a0"}{nonBreaking(siteSettings.telephone)}</a>
            <a href={siteSettings.whatsapp}>WhatsApp</a>
            <a href={siteSettings.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
            <span className="pt-2">{text(siteSettings.address, locale)}</span>
            <span>{text(siteSettings.openingHours, locale)}</span>
          </div>
        </div>
        <div className="col-span-2 min-w-0 lg:col-span-1">
          <p className="label">{locale === "ru" ? "Документы" : locale === "it" ? "Legale" : "Legal"}</p>
          {/* Phones: one line across both columns, so the two lists above it stay level. */}
          <nav className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm lg:grid [&_a]:flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center [&_a:hover]:underline">
            <Link href={`/${locale}/terms`}>{locale === "ru" ? "Условия" : locale === "it" ? "Termini" : "Terms"}</Link>
            <Link href={`/${locale}/privacy`}>{locale === "ru" ? "Конфиденциальность" : locale === "it" ? "Privacy" : "Privacy"}</Link>
            <Link href={`/${locale}/cookies`}>{locale === "ru" ? "Cookie" : locale === "it" ? "Cookie" : "Cookies"}</Link>
            <div className="basis-full"><FooterLanguages locale={locale} /></div>
          </nav>
        </div>
      </div>
    </footer>
  );
}
