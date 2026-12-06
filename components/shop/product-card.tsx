"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Product, isBespokeProduct } from "@/content/products/types";
import { Locale } from "@/lib/localization/config";
import { formatCurrency, text } from "@/lib/localization/strings";
import { ProductImage } from "@/components/ui/product-image";
import { useCart } from "@/components/cart/cart-store";

/** `eager`: the first cards on screen load at once instead of waiting for scroll. */
export function ProductCard({ product, locale, eager = false }: { product: Product; locale: Locale; eager?: boolean }) {
  const addItem = useCart((state) => state.addItem);
  const title = text(product.title, locale);
  const isBespoke = isBespokeProduct(product);
  const addLabel = locale === "ru" ? "В корзину" : locale === "it" ? "Aggiungi al carrello" : "Add to bag";
  // Made-to-order pieces are not added to the bag: the outlined button asks for a quote instead.
  const bespokeLabel = locale === "ru" ? "Запросить расчёт" : locale === "it" ? "Richiedi preventivo" : "Request a quote";
  const bespokeNote = locale === "ru" ? "Под заказ · цену подтверждаем" : locale === "it" ? "Su ordinazione · prezzo da confermare" : "Made to order · price confirmed by us";

  return (
    <article className="group flex h-full min-w-0 flex-col">
      <Link href={`/${locale}/product/${product.slug}`} className="flex flex-1 flex-col">
        <div className="lift-card photo-frame relative aspect-[4/5] overflow-hidden rounded-[0.6rem] bg-powder">
          <ProductImage src={product.images[0]} alt={title} loading={eager ? "eager" : "lazy"} sizes="(max-width: 359px) calc(100vw - 32px), (max-width: 767px) 46vw, (max-width: 1023px) 31vw, (max-width: 1560px) 23vw, 350px" className="h-full w-full object-cover" />
        </div>
        <div className="mt-3 flex flex-1 flex-col">
          {/* Narrow phone cards: the price gets its own line, so a long name never runs into it. */}
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
            <h3 className="product-card-name min-w-0 break-words">{title}</h3>
            <p className="shrink-0 text-sm tabular-nums text-ink">{formatCurrency(product.exactPrice, locale)}</p>
          </div>
          {/* What is in it: short enough to show whole. The longer description is on the product page. */}
          <p className="mt-1 text-[0.82rem] leading-5 text-graphite [text-wrap:pretty] md:text-sm">{text(product.flowerComposition, locale)}</p>
          {isBespoke ? <p className="mt-auto pt-2 text-[0.72rem] uppercase leading-4 tracking-[0.08em] text-toile">{bespokeNote}</p> : null}
        </div>
      </Link>
      {isBespoke ? (
        <Link href={`/${locale}/contact?product=${product.slug}`} className="button-secondary product-action mt-3 w-full !min-h-11 !py-2.5">
          {bespokeLabel}
        </Link>
      ) : (
        <button
          type="button"
          className="button-secondary button-soft product-action mt-3 w-full !min-h-11 !py-2.5"
          onClick={() =>
            addItem({
              id: product.slug,
              slug: product.slug,
              title,
              price: product.exactPrice,
              image: product.images[0]
            })
          }
        >
          <ShoppingBag size={16} className="hidden shrink-0 min-[1180px]:block" aria-hidden="true" />
          {addLabel}
        </button>
      )}
    </article>
  );
}
