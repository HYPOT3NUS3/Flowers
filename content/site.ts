import { LocalizedText } from "@/lib/localization/strings";

export const siteSettings = {
  brandName: "Flowers Boutique",
  descriptor: "Lake Como",
  logo: "/assets/logo/boutique-flowers-logo.png",
  announcement: {
    ru: "Доставка по Комо и побережью озера",
    en: "Delivery across Como and the Lake Como area",
    it: "Consegna a Como e lungo il Lago di Como"
  } satisfies LocalizedText,
  telephone: "+39 351 809 3005",
  telephoneHref: "tel:+393518093005",
  whatsappNumber: "393518093005",
  whatsapp: "https://wa.me/393518093005",
  // OWNER: replace with a business address on your own domain when you have one. "" hides it.
  email: "victoriat@mail.ru",
  instagram: "@flowersboutique.it",
  instagramUrl: "https://www.instagram.com/flowersboutique.it/",
  address: {
    ru: "Озеро Комо, Италия",
    en: "Lake Como, Italy",
    it: "Lago di Como, Italia"
  } satisfies LocalizedText,
  // Legal identity shown in the footer and the legal pages.
  // OWNER TO FILL IN. Any value left as "" is simply not shown on the site (no placeholder text).
  legal: {
    companyName: "",
    vatNumber: "",
    registeredAddress: "",
    paymentMethods: { ru: "", en: "", it: "" } satisfies LocalizedText,
    cancellationTerms: { ru: "", en: "", it: "" } satisfies LocalizedText
  },
  openingHours: {
    ru: "Пн-Сб 10:00-19:00",
    en: "Mon-Sat 10:00-19:00",
    it: "Lun-Sab 10:00-19:00"
  } satisfies LocalizedText,
  /** The same hours for search engines (schema.org format). OWNER: keep in step with openingHours; "" leaves them out. */
  openingHoursSchema: "Mo-Sa 10:00-19:00",
};

export const navItems = [
  { href: "/about", label: { ru: "О студии", en: "About", it: "Chi siamo" } },
  { href: "/shop", label: { ru: "Коллекции", en: "Collections", it: "Collezioni" } },
  { href: "/proposals", label: { ru: "Предложение руки и сердца", en: "Marriage proposal", it: "Proposta di matrimonio" } },
  { href: "/weddings", label: { ru: "Свадьбы", en: "Weddings", it: "Matrimoni" } },
  { href: "/events", label: { ru: "Мероприятия", en: "Events", it: "Eventi" } },
  { href: "/delivery", label: { ru: "Доставка", en: "Delivery", it: "Consegna" } }
];

export const services = [
  {
    slug: "premium-collections",
    href: "/shop",
    title: { ru: "Премиальные коллекции", en: "Premium collections", it: "Collezioni premium" },
    body: {
      ru: "Авторские букеты, корзины, цветочные композиции.",
      en: "Signature bouquets, baskets and floral arrangements.",
      it: "Bouquet d'autore, ceste e composizioni floreali."
    }
  },
  {
    slug: "wedding-floristry",
    href: "/weddings",
    title: { ru: "Свадебная флористика", en: "Wedding floristry", it: "Floristica per matrimoni" },
    body: {
      ru: "Оформление свадебной арки, декор президиума, оформление гостевых столов, авторский букет невесты, букеты и аксессуары для подружек невесты.",
      en: "Wedding arch styling, sweetheart table decor, guest table flowers, a signature bridal bouquet, bridesmaids' bouquets and floral accessories.",
      it: "Allestimento dell'arco nuziale, decorazione del tavolo degli sposi, fiori per i tavoli degli ospiti, bouquet da sposa d'autore, bouquet e accessori floreali per le damigelle."
    }
  },
  {
    slug: "marriage-proposals",
    href: "/proposals",
    title: { ru: "Предложения руки и сердца", en: "Marriage proposals", it: "Proposte di matrimonio" },
    body: {
      ru: "Романтичные цветочные сцены на озере Комо для самого важного «да».",
      en: "Romantic floral scenes on Lake Como for the most important yes.",
      it: "Scene floreali romantiche sul Lago di Como per il sì più importante."
    }
  },
  {
    slug: "events-workshops",
    href: "/events",
    title: { ru: "Мероприятия и мастер-классы", en: "Events and workshops", it: "Eventi e workshop" },
    body: {
      ru: "Мастер-классы, девичники и бизнес-встречи на озере Комо.",
      en: "Workshops, bridal gatherings and business meetings on Lake Como.",
      it: "Workshop, addii al nubilato e incontri business sul Lago di Como."
    }
  }
];

export const homeCopy = {
  heroTitle: {
    ru: "Цветы на озере Комо.",
    en: "Artful floristry on Lake Como.",
    it: "Floristica d'autore sul Lago di Como."
  },
  heroText: {
    ru: "Элегантные букеты и композиции для особых моментов.",
    en: "Elegant bouquets and floral arrangements for life's special moments.",
    it: "Bouquet e composizioni eleganti per i momenti speciali."
  },
  philosophy: {
    ru: "Авторская флористика для тех, кто видит в цветах характер, чувство и тихую роскошь.",
    en: "Artful floristry for those who see flowers as character, emotion and quiet luxury.",
    it: "Floristica d'autore per chi vede nei fiori carattere, emozione e lusso discreto."
  },
  mission: {
    ru: "Искренняя забота в каждой доставке.",
    en: "Sincere care in every delivery.",
    it: "Cura sincera in ogni consegna."
  }
};
