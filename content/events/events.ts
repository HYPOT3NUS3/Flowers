import { LocalizedText } from "@/lib/localization/strings";

export type StudioEvent = {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  eventType: "workshop" | "gathering" | "private";
  date: string;
  startTime: string;
  endTime: string;
  location: LocalizedText;
  price: number;
  seatsTotal: number;
  seatsAvailable: number;
  images: string[];
  bookingEnabled: boolean;
  archived: boolean;
  paymentUrl?: string;
  /** Example records written while building the site. Never shown to visitors. */
  isDemo?: boolean;
};

// These records are examples written while building the site (isDemo), so the site hides them.
// Add real events here (without isDemo), or through Sanity once it is connected.
export const events: StudioEvent[] = [
  {
    id: "e-001",
    slug: "summer-table-flowers",
    title: { ru: "Летний стол у озера", en: "Summer Table by the Lake", it: "Tavola Estiva sul Lago" },
    description: { ru: "Флористический мастер-класс по низким настольным композициям.", en: "A floral workshop dedicated to low table arrangements.", it: "Workshop floreale dedicato alle composizioni basse da tavola." },
    eventType: "workshop",
    date: "2026-08-08",
    startTime: "11:00",
    endTime: "13:30",
    location: { ru: "Центр Комо", en: "Como centre", it: "Como centro" },
    price: 145,
    seatsTotal: 12,
    seatsAvailable: 6,
    images: [],
    bookingEnabled: true,
    archived: false,
    isDemo: true
  },
  {
    id: "e-002",
    slug: "villa-flowers-evening",
    title: { ru: "Цветы для вечера на вилле", en: "Villa Flowers Evening", it: "Fiori per una Sera in Villa" },
    description: { ru: "Закрытая встреча о цветах, сервировке и атмосфере приема.", en: "An intimate gathering about flowers, tablescapes and hosting atmosphere.", it: "Un incontro intimo su fiori, mise en place e atmosfera dell'accoglienza." },
    eventType: "gathering",
    date: "2026-09-12",
    startTime: "17:30",
    endTime: "20:00",
    location: { ru: "Черноббио", en: "Cernobbio", it: "Cernobbio" },
    price: 180,
    seatsTotal: 10,
    seatsAvailable: 4,
    images: [],
    bookingEnabled: true,
    archived: false,
    isDemo: true
  },
  {
    id: "e-003",
    slug: "bridal-bouquet-study",
    title: { ru: "Эскиз букета невесты", en: "Bridal Bouquet Study", it: "Studio del Bouquet da Sposa" },
    description: { ru: "Мастер-класс о силуэте, пропорции и сезонности свадебного букета.", en: "A masterclass on silhouette, proportion and seasonality in bridal bouquets.", it: "Masterclass su silhouette, proporzione e stagionalità del bouquet da sposa." },
    eventType: "workshop",
    date: "2026-10-04",
    startTime: "10:30",
    endTime: "13:00",
    location: { ru: "Студия на озере Комо", en: "Lake Como studio", it: "Studio sul Lago di Como" },
    price: 160,
    seatsTotal: 14,
    seatsAvailable: 9,
    images: [],
    bookingEnabled: true,
    archived: false,
    isDemo: true
  },
  {
    id: "e-004",
    slug: "spring-como-archive",
    title: { ru: "Весенняя встреча в Комо", en: "Spring Gathering in Como", it: "Incontro di Primavera a Como" },
    description: { ru: "Архивная встреча о сезонной флористике.", en: "Past gathering on seasonal floristry.", it: "Incontro passato sulla floristica stagionale." },
    eventType: "gathering",
    date: "2026-04-18",
    startTime: "11:00",
    endTime: "13:00",
    location: { ru: "Комо", en: "Como", it: "Como" },
    price: 120,
    seatsTotal: 12,
    seatsAvailable: 0,
    images: [],
    bookingEnabled: false,
    archived: true,
    isDemo: true
  },
  {
    id: "e-005",
    slug: "may-villa-table-archive",
    title: { ru: "Майская сервировка виллы", en: "May Villa Tablescape", it: "Mise en Place di Maggio" },
    description: { ru: "Архивный мастер-класс о цветах для ужина.", en: "Past workshop on dinner flowers.", it: "Workshop passato sui fiori per la cena." },
    eventType: "workshop",
    date: "2026-05-23",
    startTime: "16:00",
    endTime: "18:00",
    location: { ru: "Блевио", en: "Blevio", it: "Blevio" },
    price: 150,
    seatsTotal: 10,
    seatsAvailable: 0,
    images: [],
    bookingEnabled: false,
    archived: true,
    isDemo: true
  },
  {
    id: "e-006",
    slug: "june-proposal-flowers-archive",
    title: { ru: "Цветы для предложения", en: "Flowers for a Proposal", it: "Fiori per una Proposta" },
    description: { ru: "Архивный разговор о романтических локациях Комо.", en: "Past talk about romantic Como locations.", it: "Conversazione passata sulle location romantiche del Lago di Como." },
    eventType: "private",
    date: "2026-06-15",
    startTime: "18:00",
    endTime: "19:30",
    location: { ru: "Белладжо", en: "Bellagio", it: "Bellagio" },
    price: 95,
    seatsTotal: 8,
    seatsAvailable: 0,
    images: [],
    bookingEnabled: false,
    archived: true,
    isDemo: true
  }
];

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(new Date());

export function upcomingEvents() {
  return events
    .filter((event) => !event.isDemo && !event.archived && event.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function archivedEvents() {
  return events
    .filter((event) => !event.isDemo && (event.archived || event.date < today()))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** A place can be booked only for a real event that has not happened yet. */
export function isBookable(event: StudioEvent) {
  return event.bookingEnabled && !event.isDemo && !event.archived && event.date >= today();
}
