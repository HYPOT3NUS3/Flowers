import { LocalizedText } from "@/lib/localization/strings";

/** `id` is what the order form saves; the label is only shown, so the language never changes the zone. */
export type DeliveryTown = { id: string; label: LocalizedText };

export type DeliveryZone = {
  zoneName: LocalizedText;
  towns: DeliveryTown[];
  postalCodes: string[];
  deliveryFee: number;
  minimumLeadTimeHours: number;
  active: boolean;
  manualQuote?: boolean;
};

// Editable demonstration values. Replace fees and coverage with verified commercial data before launch.
export const deliveryZones: DeliveryZone[] = [
  {
    zoneName: { ru: "Центр Комо", en: "Como centre", it: "Como centro" },
    towns: [{ id: "como", label: { ru: "Комо", en: "Como", it: "Como" } }],
    postalCodes: ["22100"],
    deliveryFee: 0,
    minimumLeadTimeHours: 24,
    active: true
  },
  {
    zoneName: { ru: "Ближайшие города у озера Комо", en: "Lake Como nearby towns", it: "Paesi vicini sul Lago di Como" },
    towns: [
      { id: "cernobbio", label: { ru: "Черноббио", en: "Cernobbio", it: "Cernobbio" } },
      { id: "blevio", label: { ru: "Блевио", en: "Blevio", it: "Blevio" } },
      { id: "brunate", label: { ru: "Брунате", en: "Brunate", it: "Brunate" } },
      { id: "lipomo", label: { ru: "Липомо", en: "Lipomo", it: "Lipomo" } },
      { id: "moltrasio", label: { ru: "Мольтразио", en: "Moltrasio", it: "Moltrasio" } }
    ],
    postalCodes: ["22012", "22020", "22034", "22030", "22010"],
    deliveryFee: 20,
    minimumLeadTimeHours: 36,
    active: true
  },
  {
    zoneName: { ru: "Виллы и дальние направления у озера", en: "Lake villas and distant destinations", it: "Ville e destinazioni più lontane sul lago" },
    towns: [
      { id: "bellagio", label: { ru: "Белладжо", en: "Bellagio", it: "Bellagio" } },
      { id: "menaggio", label: { ru: "Менаджо", en: "Menaggio", it: "Menaggio" } },
      { id: "tremezzo", label: { ru: "Тремеццо", en: "Tremezzo", it: "Tremezzo" } },
      { id: "varenna", label: { ru: "Варенна", en: "Varenna", it: "Varenna" } }
    ],
    postalCodes: ["22021", "22017", "22016", "23829"],
    deliveryFee: 50,
    minimumLeadTimeHours: 72,
    active: true,
    manualQuote: true
  },
  {
    zoneName: { ru: "Другие города", en: "Other cities", it: "Altre città" },
    towns: [
      { id: "varese", label: { ru: "Варезе", en: "Varese", it: "Varese" } },
      { id: "milan", label: { ru: "Милан", en: "Milan", it: "Milano" } }
    ],
    postalCodes: [],
    deliveryFee: 50,
    minimumLeadTimeHours: 72,
    active: true,
    manualQuote: true
  }
];

/** "Another town": the customer types it, and the studio confirms whether and when it can deliver. */
export const OTHER_TOWN = "other";

/** Every town the studio lists, in zone order (nearest first). */
export const deliveryTowns: DeliveryTown[] = deliveryZones.filter((zone) => zone.active).flatMap((zone) => zone.towns);
