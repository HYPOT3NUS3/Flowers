import { EnquiryForm } from "@/components/forms/enquiry-form";
import { InstagramIcon } from "@/components/ui/instagram-icon";
import { siteSettings } from "@/content/site";
import { products } from "@/content/products/products";
import { events } from "@/content/events/events";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { pageMetadata } from "@/lib/seo/page-metadata";

type ContactSearch = { product?: string | string[]; event?: string | string[]; service?: string | string[] };

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Turns ?product= / ?event= / ?service= into a readable line for the form and the WhatsApp message. */
function enquirySubject(search: ContactSearch, locale: Locale) {
  const productSlug = first(search.product);
  const product = productSlug ? products.find((item) => item.slug === productSlug) : undefined;
  const quote = (name: string) => (locale === "en" ? `“${name}”` : `«${name}»`);
  if (product) return `${locale === "ru" ? "композиция" : locale === "it" ? "composizione" : "arrangement"} ${quote(text(product.title, locale))}`;
  const eventSlug = first(search.event);
  const event = eventSlug ? events.find((item) => item.slug === eventSlug) : undefined;
  if (event) return `${locale === "ru" ? "мероприятие" : locale === "it" ? "evento" : "event"} ${quote(text(event.title, locale))}`;
  // Only known topics: free text from a link is never shown or put into the message.
  const service = first(search.service);
  const services: Record<string, [string, string, string]> = {
    bespoke: ["букет под мой бюджет", "a bouquet to my budget", "un bouquet secondo il mio budget"],
    weddings: ["свадебная флористика", "wedding flowers", "fiori per il matrimonio"],
    proposals: ["оформление предложения руки и сердца", "flowers for a marriage proposal", "fiori per una proposta di matrimonio"],
    services: ["цветочное оформление", "floral design", "allestimento floreale"],
    workshop: ["частный мастер-класс", "a private workshop", "un workshop privato"]
  };
  const topic = service ? services[service] : undefined;
  if (topic) return locale === "ru" ? topic[0] : locale === "it" ? topic[2] : topic[1];
  return undefined;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "contact", "/contact");
}

export default async function ContactPage({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<ContactSearch> }) {
  const { locale } = await params;
  const subject = enquirySubject(await searchParams, locale);
  const copy = {
    label: locale === "ru" ? "Связь" : locale === "it" ? "Contatti" : "Contact",
    title: locale === "ru" ? "Связаться со студией" : locale === "it" ? "Contatta lo studio" : "Contact the studio",
    intro:
      locale === "ru"
        ? "Напишите нам в WhatsApp, Instagram или на email, и мы поможем с заказом, доставкой или цветочным оформлением."
        : locale === "it"
          ? "Scrivici su WhatsApp, Instagram o via email: ti aiutiamo con ordini, consegne e allestimenti floreali."
          : "Message us on WhatsApp, Instagram or email for orders, delivery questions and floral projects.",
    phoneAndWhatsapp: locale === "ru" ? "Телефон и WhatsApp" : locale === "it" ? "Telefono e WhatsApp" : "Phone and WhatsApp",
    call: locale === "ru" ? "Позвонить" : locale === "it" ? "Chiama" : "Call",
    email: locale === "ru" ? "Email" : locale === "it" ? "Email" : "Email",
    address: locale === "ru" ? "Адрес" : locale === "it" ? "Indirizzo" : "Address"
  };
  const contactLinks = [
    {
      href: siteSettings.instagramUrl,
      label: "Instagram",
      value: siteSettings.instagram,
      icon: <InstagramIcon size={19} />
    },
    {
      href: `mailto:${siteSettings.email}`,
      label: copy.email,
      value: siteSettings.email,
      icon: <Mail size={19} aria-hidden="true" />
    }
  ].filter((item) => item.value);

  return (
    <section className="container-shell grid items-start gap-7 py-9 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-10 md:py-14">
      <div>
        <p className="label text-toile">{copy.label}</p>
        <h1 className="page-title mt-4">{copy.title}</h1>
        <p className="mt-4 max-w-xl leading-7 text-graphite">{copy.intro}</p>
        <div className="mt-5 grid gap-2.5">
          {/* One number, two ways to use it: call or WhatsApp. */}
          {siteSettings.telephone ? (
            <div className="surface-panel grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl p-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-on-tint"><Phone size={19} aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="label block text-toile">{copy.phoneAndWhatsapp}</span>
                <span className="mt-1 block text-sm text-graphite">{siteSettings.telephone}</span>
              </span>
              <div className="col-span-2 grid grid-cols-2 gap-2">
                <a href={siteSettings.telephoneHref} className="button-secondary !min-h-11 gap-2 !px-3">
                  <Phone size={16} aria-hidden="true" />
                  {copy.call}
                </a>
                <a href={siteSettings.whatsapp} target="_blank" rel="noreferrer" className="button-primary !min-h-11 gap-2 !px-3">
                  <MessageCircle size={16} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          ) : null}
          {contactLinks.map((item) => (
            <a key={item.href} href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel={item.href.startsWith("http") ? "noreferrer" : undefined} className="surface-panel grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl p-3 transition-colors hover:border-ink/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-on-tint">{item.icon}</span>
              <span>
                <span className="label block text-toile">{item.label}</span>
                <span className="mt-1 block text-sm text-graphite [overflow-wrap:anywhere]">{item.value}</span>
              </span>
            </a>
          ))}
          <div className="surface-panel grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tint text-on-tint"><MapPin size={19} aria-hidden="true" /></span>
            <span>
              <span className="label block text-toile">{copy.address}</span>
              <span className="mt-1 block text-sm text-graphite">{text(siteSettings.address, locale)}</span>
            </span>
          </div>
        </div>
      </div>
      <div className="min-w-0 border-t border-[var(--border)] pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
        <EnquiryForm locale={locale} subject={subject} />
      </div>
    </section>
  );
}
