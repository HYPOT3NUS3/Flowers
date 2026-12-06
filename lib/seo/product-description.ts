import { Product } from "@/content/products/types";
import { siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

const MAX = 155;

/**
 * A 120-155 character search description for a product, built only from facts already in the
 * product data (name, description, composition) and the delivery area, in the page's language.
 */
export function productMetaDescription(product: Product, locale: Locale) {
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const title = text(product.title, locale);
  const sentence = (value: string) => (value ? value.trim().replace(/[.!]*$/, ".") : "");
  const composition = text(product.flowerComposition, locale).trim().replace(/\.$/, "");

  const parts = [
    pick(`${title} от Flowers Boutique.`, `${title} by Flowers Boutique.`, `${title} di Flowers Boutique.`),
    ...splitSentences(text(product.shortDescription, locale)),
    composition ? `${pick("Состав", "Composition", "Composizione")}: ${composition.charAt(0).toLowerCase()}${composition.slice(1)}.` : "",
    sentence(text(siteSettings.announcement, locale)),
    pick("Заказ онлайн или в WhatsApp.", "Order online or on WhatsApp.", "Ordina online o su WhatsApp.")
  ].filter(Boolean);

  // Add whole sentences while they fit; skip one that would overflow and try the shorter ones after it.
  let result = "";
  for (const part of parts) {
    const next = result ? `${result} ${part}` : part;
    if (next.length <= MAX) result = next;
  }
  return result;
}

function splitSentences(value: string) {
  return (value.match(/[^.!?]+[.!?]*/g) ?? []).map((part) => part.trim()).filter(Boolean);
}
