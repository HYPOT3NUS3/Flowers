import type { Metadata } from "next";
import { photos } from "@/content/photos";
import { Locale, locales } from "@/lib/localization/config";

/**
 * The site's public address. NEXT_PUBLIC_SITE_URL wins; on Netlify, URL (the site's main address,
 * set by Netlify at build time) is the fallback, so links never point to localhost in production.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000").replace(/\/+$/, "");

type Copy = { title: [string, string, string]; description: [string, string, string] };

/** Title and description per page, in ru / en / it order. */
export const pageCopy = {
  home: {
    title: ["Flowers Boutique | Цветы на озере Комо", "Flowers Boutique | Artful floristry on Lake Como", "Flowers Boutique | Floristica d'autore sul Lago di Como"],
    description: [
      "Авторские букеты и композиции с доставкой по Комо и озеру, свадебная флористика и оформление предложений. Заказ через WhatsApp.",
      "Signature bouquets and arrangements delivered across Como and the lake, wedding floristry and proposal styling. Order on WhatsApp.",
      "Bouquet e composizioni d'autore con consegna a Como e sul lago, fiori per matrimoni e proposte. Ordina su WhatsApp."
    ]
  },
  shop: {
    title: ["Коллекции букетов", "Bouquet collections", "Collezioni di bouquet"],
    description: [
      "Авторские букеты, корзины и композиции Flowers Boutique. Наличие цветов и детали подтверждаем в WhatsApp.",
      "Signature bouquets, baskets and arrangements by Flowers Boutique. We confirm flowers and details on WhatsApp.",
      "Bouquet, ceste e composizioni d'autore di Flowers Boutique. Fiori e dettagli confermati su WhatsApp."
    ]
  },
  services: {
    title: ["Услуги студии", "Studio services", "Servizi dello studio"],
    description: [
      "Коллекции, свадьбы, предложения руки и сердца, мероприятия и мастер-классы на озере Комо.",
      "Collections, weddings, marriage proposals, events and workshops on Lake Como.",
      "Collezioni, matrimoni, proposte di matrimonio, eventi e workshop sul Lago di Como."
    ]
  },
  weddings: {
    title: ["Свадебная флористика на озере Комо", "Wedding flowers on Lake Como", "Fiori per matrimoni sul Lago di Como"],
    description: [
      "Букет невесты, арки, декор столов, оформление вилл и лодок. Обсудим вашу свадьбу в WhatsApp.",
      "Bridal bouquets, arches, table decor, villas and boats. Let's talk about your wedding on WhatsApp.",
      "Bouquet da sposa, archi, tavoli, ville e barche. Parliamo del vostro matrimonio su WhatsApp."
    ]
  },
  proposals: {
    title: ["Оформление предложения руки и сердца", "Marriage proposal flowers", "Fiori per proposte di matrimonio"],
    description: [
      "Цветочное оформление лодок, вилл и романтических мест на озере Комо для предложения руки и сердца.",
      "Floral styling for boats, villas and romantic spots on Lake Como for your marriage proposal.",
      "Allestimenti floreali per barche, ville e luoghi romantici sul Lago di Como per la tua proposta."
    ]
  },
  events: {
    title: ["Мероприятия и мастер-классы", "Events and workshops", "Eventi e workshop"],
    description: [
      "Цветочные мероприятия и мастер-классы Flowers Boutique на озере Комо.",
      "Floral events and workshops by Flowers Boutique on Lake Como.",
      "Eventi floreali e workshop di Flowers Boutique sul Lago di Como."
    ]
  },
  archive: {
    title: ["Прошедшие мероприятия", "Past events", "Eventi passati"],
    description: [
      "Как проходили мероприятия Flowers Boutique.",
      "A look back at Flowers Boutique events.",
      "Gli eventi passati di Flowers Boutique."
    ]
  },
  workshops: {
    title: ["Мастер-классы", "Workshops", "Workshop"],
    description: [
      "Флористические мастер-классы на озере Комо: группы и частные занятия по запросу.",
      "Floristry workshops on Lake Como: group and private sessions on request.",
      "Workshop di floristica sul Lago di Como: in gruppo o privati su richiesta."
    ]
  },
  about: {
    title: ["О студии", "About the studio", "Chi siamo"],
    description: [
      "Flowers Boutique: авторская флористика на озере Комо.",
      "Flowers Boutique: artful floristry on Lake Como.",
      "Flowers Boutique: floristica d'autore sul Lago di Como."
    ]
  },
  delivery: {
    title: ["Доставка цветов по Комо", "Flower delivery in Como", "Consegna fiori a Como"],
    description: [
      "Доставка по Комо, в города на озере, на виллы и в отели. Стоимость зависит от адреса и подтверждается в WhatsApp.",
      "Delivery across Como, the lake towns, villas and hotels. The fee depends on the address and is confirmed on WhatsApp.",
      "Consegna a Como, nei paesi del lago, in ville e hotel. Il costo dipende dall'indirizzo e si conferma su WhatsApp."
    ]
  },
  contact: {
    title: ["Контакты", "Contact", "Contatti"],
    description: [
      "Напишите Flowers Boutique в WhatsApp или оставьте запрос на сайте.",
      "Write to Flowers Boutique on WhatsApp or send a request through the site.",
      "Scrivi a Flowers Boutique su WhatsApp o invia una richiesta dal sito."
    ]
  },
  cart: {
    title: ["Корзина", "Bag", "Carrello"],
    description: ["Ваша корзина.", "Your bag.", "Il tuo carrello."]
  },
  checkout: {
    title: ["Оформление заявки", "Order request", "Richiesta d'ordine"],
    description: ["Отправка заявки в WhatsApp.", "Send your request on WhatsApp.", "Invia la richiesta su WhatsApp."]
  },
  privacy: {
    title: ["Политика конфиденциальности", "Privacy policy", "Informativa sulla privacy"],
    description: ["Как Flowers Boutique обрабатывает персональные данные.", "How Flowers Boutique handles personal data.", "Come Flowers Boutique tratta i dati personali."]
  },
  terms: {
    title: ["Условия заказа", "Order terms", "Condizioni d'ordine"],
    description: ["Условия заказа цветов в Flowers Boutique.", "Terms for ordering flowers from Flowers Boutique.", "Condizioni per ordinare fiori da Flowers Boutique."]
  },
  cookies: {
    title: ["Файлы cookie", "Cookies", "Cookie"],
    description: ["Какие файлы cookie использует сайт.", "Which cookies the site uses.", "Quali cookie usa il sito."]
  }
} satisfies Record<string, Copy>;

export type PageKey = keyof typeof pageCopy;

const pick = (locale: Locale, values: [string, string, string]) => values[locale === "ru" ? 0 : locale === "en" ? 1 : 2];

/**
 * Metadata for one page: its own title and description, a canonical address,
 * links to the same page in the other languages, and a share photo.
 * `path` is the page's path without the locale, e.g. "/delivery" ("" for home).
 */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  image = photos.hero.src,
  noindex = false
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}): Metadata {
  const languages = Object.fromEntries(locales.map((item) => [item, `/${item}${path}`]));
  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages: { ...languages, "x-default": `/en${path}` } },
    openGraph: {
      type: "website",
      siteName: "Flowers Boutique",
      locale: locale === "ru" ? "ru_RU" : locale === "it" ? "it_IT" : "en_GB",
      url: `/${locale}${path}`,
      title,
      description,
      images: [{ url: image }]
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...(noindex ? { robots: { index: false, follow: true } } : {})
  };
}

/** Metadata for a page listed in pageCopy. */
export function pageMetadata(locale: Locale, key: PageKey, path: string, options: { noindex?: boolean; image?: string } = {}): Metadata {
  const copy: Copy = pageCopy[key];
  return buildMetadata({ locale, path, title: pick(locale, copy.title), description: pick(locale, copy.description), ...options });
}
