"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Locale } from "@/lib/localization/config";
import { formatCurrency } from "@/lib/localization/strings";
import { ProductImage } from "@/components/ui/product-image";
import { useCart, useCartTotals } from "./cart-store";
import { QuantityStepper } from "./quantity-stepper";

export function CartDrawer({ locale }: { locale: Locale }) {
  const { items, drawerOpen, closeDrawer, removeItem, updateQuantity } = useCart();
  const { subtotal } = useCartTotals();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Close on navigation and on Escape.
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (!drawerOpen) return;
    // Move keyboard focus into the dialog, and give it back to whatever opened it on close.
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("drawer-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("drawer-open");
      opener?.focus?.();
    };
  }, [drawerOpen, closeDrawer]);
  const copy = {
    bag: locale === "ru" ? "Корзина" : locale === "it" ? "Carrello" : "Cart",
    close: locale === "ru" ? "Закрыть корзину" : locale === "it" ? "Chiudi il carrello" : "Close cart",
    empty: locale === "ru" ? "Корзина пуста." : locale === "it" ? "Il carrello è vuoto." : "Your cart is empty.",
    remove: locale === "ru" ? "Удалить" : locale === "it" ? "Rimuovi" : "Remove",
    qty: locale === "ru" ? "Количество" : locale === "it" ? "Quantità" : "Quantity",
    subtotal: locale === "ru" ? "Итого" : locale === "it" ? "Subtotale" : "Subtotal",
    viewBag: locale === "ru" ? "Открыть корзину" : locale === "it" ? "Vedi carrello" : "View cart",
    checkout: locale === "ru" ? "Оформить заказ" : locale === "it" ? "Procedi all'ordine" : "Checkout"
  };

  if (!drawerOpen) return null;

  return (
    <div data-lenis-prevent className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={copy.bag}>
      <button className="cart-backdrop absolute inset-0 bg-ink/30" aria-label={copy.close} onClick={closeDrawer} />
      <aside className="cart-panel absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-porcelain shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
          <p className="font-serif text-2xl font-medium">{copy.bag}</p>
          <button ref={closeRef} className="flex min-h-11 min-w-11 items-center justify-center rounded-full transition hover:bg-[var(--button-dark)] hover:text-[var(--button-dark-text)]" onClick={closeDrawer} aria-label={copy.close}>
            <X />
          </button>
        </div>
        <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
          {items.length === 0 ? (
            <p className="section-title">{copy.empty}</p>
          ) : (
            <div className="grid gap-5">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-[clamp(64px,20vw,92px)_minmax(0,1fr)] gap-3 sm:gap-4">
                  <div className="aspect-[4/5] overflow-hidden rounded-[0.4rem] bg-powder">
                    <ProductImage src={item.image} alt={item.title} sizes="92px" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="product-card-name">{item.title}</p>
                      <button className="min-h-11 text-xs uppercase tracking-[0.08em] hover:underline" onClick={() => removeItem(item.id)}>{copy.remove}</button>
                    </div>
                    <p className="mt-1 text-sm text-graphite">{formatCurrency(item.price, locale)}</p>
                    <div className="mt-2">
                      <QuantityStepper value={item.quantity} onChange={(next) => updateQuantity(item.id, next)} locale={locale} label={`${copy.qty}: ${item.title}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="border-t border-[var(--border)] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
          <div className="mb-4 flex justify-between">
            <span>{copy.subtotal}</span>
            <strong>{formatCurrency(subtotal, locale)}</strong>
          </div>
          <div className="grid gap-3">
            <Link href={`/${locale}/cart`} className="button-secondary" onClick={closeDrawer}>
              {copy.viewBag}
            </Link>
            <Link href={`/${locale}/checkout`} className="button-primary" onClick={closeDrawer}>
              {copy.checkout}
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
