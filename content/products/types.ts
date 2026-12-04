import { LocalizedText } from "@/lib/localization/strings";

export type BudgetBand = "100-150" | "150-200" | "200-300" | "300-500" | "500-plus";

export type Product = {
  id: string;
  slug: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  exactPrice: number;
  images: string[];
  categories: string[];
  flowerComposition: LocalizedText;
  sizeDescription: LocalizedText;
  careInstructions: LocalizedText;
  seasonalDisclaimer: LocalizedText;
  featured: boolean;
  available: boolean;
  madeToOrder: boolean;
  minimumLeadTimeHours: number;
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
};

export const budgetBands: {
  id: BudgetBand;
  label: string;
  description: LocalizedText;
}[] = [
  {
    id: "100-150",
    label: "€100-€150",
    description: {
      ru: "Изящные авторские букеты и цветочные комплименты.",
      en: "Elegant signature bouquets and floral compliments.",
      it: "Bouquet d'autore eleganti e pensieri floreali."
    }
  },
  {
    id: "150-200",
    label: "€150-€200",
    description: {
      ru: "Деликатные композиции среднего размера.",
      en: "Refined medium-size compositions.",
      it: "Composizioni raffinate di dimensione media."
    }
  },
  {
    id: "200-300",
    label: "€200-€300",
    description: {
      ru: "Объемные премиальные букеты.",
      en: "Full, generous premium bouquets.",
      it: "Bouquet ricchi, generosi e di alto livello."
    }
  },
  {
    id: "300-500",
    label: "€300-€500",
    description: {
      ru: "Особые коллекции и масштабные подарки.",
      en: "Exclusive collections and statement gifts.",
      it: "Collezioni esclusive e regali di grande presenza."
    }
  },
  {
    id: "500-plus",
    label: "€500+",
    description: {
      ru: "Авторская флористика и VIP-композиции.",
      en: "Signature floristry and VIP compositions.",
      it: "Floristica d'autore e composizioni VIP."
    }
  }
];

export function getBudgetBand(price: number): BudgetBand {
  if (price < 150) return "100-150";
  if (price < 200) return "150-200";
  if (price < 300) return "200-300";
  if (price < 500) return "300-500";
  return "500-plus";
}

/** Arrangements from this price up are made on request: no cart, no card payment. */
export const BESPOKE_PRICE_FROM = 500;

export function isBespokeProduct(product: Pick<Product, "exactPrice">) {
  return product.exactPrice >= BESPOKE_PRICE_FROM;
}
