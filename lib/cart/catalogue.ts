import type { BagCatalogue } from "@/components/cart/cart-store";
import { products } from "@/content/products/products";
import { isBespokeProduct } from "@/content/products/types";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

/** Every arrangement that can go in the bag today, with its current name, photo and price. */
export function bagCatalogue(locale: Locale): BagCatalogue {
  return Object.fromEntries(
    products
      .filter((product) => product.available && !isBespokeProduct(product))
      .map((product) => [
        product.slug,
        { id: product.slug, title: text(product.title, locale), price: product.exactPrice, image: product.images[0] }
      ])
  );
}
