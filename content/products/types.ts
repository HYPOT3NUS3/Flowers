import { LocalizedText } from "@/lib/localization/strings";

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

/** Arrangements from this price up are made on request: no cart, no card payment. */
export const BESPOKE_PRICE_FROM = 500;

export function isBespokeProduct(product: Pick<Product, "exactPrice">) {
  return product.exactPrice >= BESPOKE_PRICE_FROM;
}
