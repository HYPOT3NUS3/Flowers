// Every large photograph on the site lives in /public/photos and is listed here.
// To swap one, save the new JPG into that folder, then update its entry below:
// width and height are the file's real pixels; "focus" says what must stay in view when cropped.
// See public/photos/README.md for where each one shows.

import { LocalizedText } from "@/lib/localization/strings";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: LocalizedText;
  /** CSS object-position per place the photo is cropped. */
  focus: { tile?: string; hero?: string; band?: string };
};

const hero: Photo = {
  src: "/photos/hero-lake-como-gate.jpg",
  width: 1717,
  height: 2576,
  alt: {
    ru: "Кованая калитка и витая колонна на террасе виллы над озером Комо, впереди белые цветы",
    en: "Wrought-iron gate and twisted stone column on a villa terrace above Lake Como, white flowers in front",
    it: "Cancello in ferro battuto e colonna tortile su una terrazza di villa sul Lago di Como, fiori bianchi in primo piano"
  },
  // Keeps the column (far left), the whole gate and the lake.
  focus: { hero: "12% 75%" }
};

const premium: Photo = {
  src: "/photos/premium-collection-basket.jpg",
  width: 1086,
  height: 1448,
  alt: {
    ru: "Плетёная корзина с розовыми и белыми гортензиями и розами на светлом мраморном столе",
    en: "Woven basket of pink and white hydrangeas and roses on a pale marble table",
    it: "Cesto intrecciato con ortensie rosa e bianche e rose su un tavolo di marmo chiaro"
  },
  focus: { tile: "50% 50%", hero: "50% 60%" }
};

const events: Photo = {
  src: "/photos/events-workshop-florist.jpg",
  width: 1707,
  height: 2560,
  alt: {
    ru: "Флорист показывает, как составить композицию из тёмно-красных цветов в серебряной чаше",
    en: "Florist demonstrating a dark red arrangement in a silver bowl",
    it: "Fiorista mostra una composizione rosso scuro in una ciotola d'argento"
  },
  focus: { tile: "50% 20%" }
};

const wedding: Photo = {
  src: "/photos/wedding-floristry-villa-couple.jpg",
  width: 1707,
  height: 2560,
  alt: {
    ru: "Жених и невеста с бокалами шампанского в зале виллы, рядом белые и пудровые розы",
    en: "Bride and groom with champagne glasses in a frescoed villa room, beside white and blush roses",
    it: "Sposi con calici di champagne in una sala affrescata di villa, accanto a rose bianche e cipria"
  },
  focus: { tile: "40% 45%", hero: "45% 50%", band: "45% 45%" }
};

const proposal: Photo = {
  src: "/photos/marriage-proposal-boat-peonies.jpg",
  width: 1320,
  height: 1590,
  alt: {
    ru: "Девушка в лодке на озере Комо с букетом розовых пионов показывает помолвочное кольцо",
    en: "Young woman on a boat on Lake Como holding pink peonies and showing her engagement ring",
    it: "Ragazza in barca sul Lago di Como con peonie rosa mostra l'anello di fidanzamento"
  },
  // Right-aligned tile crops the black boat engine on the left.
  focus: { tile: "100% 50%", hero: "80% 50%" }
};

const boat: Photo = {
  src: "/photos/lake-como-boat-villa.jpg",
  width: 948,
  height: 1524,
  alt: {
    ru: "Деревянный катер на озере Комо напротив жёлтой виллы с кипарисами",
    en: "Wooden motorboat on Lake Como facing a yellow villa among cypresses",
    it: "Motoscafo in legno sul Lago di Como davanti a una villa gialla tra i cipressi"
  },
  // Keeps the villa and the boat together while the photo drifts.
  focus: { band: "30% 62%" }
};

const studio: Photo = {
  src: "/photos/studio-florist-carnation.jpg",
  width: 1333,
  height: 2000,
  alt: {
    ru: "Флорист рассматривает белую гвоздику в руках",
    en: "Florist looking closely at a white carnation in their hands",
    it: "Fiorista osserva da vicino un garofano bianco tra le mani"
  },
  focus: { band: "50% 40%" }
};

export const photos = {
  hero,
  weddings: wedding,
  /** Home: studio section beside the philosophy. */
  studio,
  /** Home: the drifting photograph, lowest on the page. */
  homeBand: boat,
  services: {
    "premium-collections": premium,
    "wedding-floristry": wedding,
    "marriage-proposals": proposal,
    "events-workshops": events
  } as Record<string, Photo>
};

/** Product photo for a product slug: /photos/products/<slug>.jpg */
export const productPhoto = (slug: string) => `/photos/products/${slug}.jpg`;
