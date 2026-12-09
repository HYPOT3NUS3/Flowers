import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../fonts.css";
import "../globals.css";
import { Header } from "@/components/layout/header";
import { upcomingEvents } from "@/content/events/events";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { ScrollReveals } from "@/components/motion/scroll-reveals";
import { bagCatalogue } from "@/lib/cart/catalogue";
import { isLocale, Locale, locales } from "@/lib/localization/config";
import { siteUrl } from "@/lib/seo/page-metadata";

// Browser bar colour on phones: the ivory of the header.
export const viewport: Viewport = {
  themeColor: "#f7f4ec"
};

// Ready-made pages are refreshed hourly, so an event whose day has passed leaves the site by itself.
export const revalidate = 3600;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const description =
    locale === "ru"
      ? "Flowers Boutique: авторская флористика, доставка цветов, свадьбы и мероприятия на озере Комо."
      : locale === "it"
        ? "Flowers Boutique: floristica d'autore, consegna fiori, matrimoni ed eventi sul Lago di Como."
        : "Flowers Boutique: artful floristry, flower delivery, weddings and events on Lake Como.";
  // Each page sets its own title, canonical address and language links (lib/seo/page-metadata.ts).
  return {
    metadataBase: new URL(siteUrl),
    title: { default: "Flowers Boutique | Lake Como", template: "%s | Flowers Boutique" },
    description,
    applicationName: "Flowers Boutique"
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  // Lets every page be built ahead of time instead of on each visit.
  setRequestLocale(locale);
  const messages = (await import(`../../content/messages/${locale}.json`)).default;

  // Colour palette: warm graphite and champagne by default. For the original blue, add data-palette="toile-blue" to <html>.
  return (
    <html lang={locale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* TEMPORARY, for the colour review: open any page with ?palette=bouquet to preview the new colours, ?palette=default to go back. Remove after approval. */}
        <script dangerouslySetInnerHTML={{ __html: `try{var q=new URLSearchParams(location.search).get("palette"),k="flowers-palette";if(q)sessionStorage.setItem(k,q);var v=sessionStorage.getItem(k);if(v&&v!=="default")document.documentElement.dataset.palette=v}catch(e){}` }} />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a href="#main" className="skip-link">{locale === "ru" ? "Перейти к содержанию" : locale === "it" ? "Vai al contenuto" : "Skip to content"}</a>
          {/* Events joins the main menu only while there are open dates; the page stays reachable from the footer. */}
          <Header locale={locale} showEvents={upcomingEvents().length > 0} />
          <main id="main" tabIndex={-1} className="site-main">{children}</main>
          <Footer locale={locale} />
          <CartDrawer locale={locale} catalogue={bagCatalogue(locale)} />
          <FloatingWhatsApp locale={locale} />
          <SmoothScroll />
          <ScrollReveals />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
