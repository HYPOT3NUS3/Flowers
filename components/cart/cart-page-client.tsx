"use client";

import Link from "next/link";
import { Locale } from "@/lib/localization/config";
import { formatCurrency } from "@/lib/localization/strings";
import { ProductImage } from "@/components/ui/product-image";
import { useCart, useCartTotals } from "./cart-store";

export function CartPageClient({ locale }: { locale: Locale }) {
  const { items, removeItem, updateQuantity } = useCart();
  const { subtotal } = useCartTotals();
  const copy = {
    empty: locale === "ru" ? "Корзина пуста." : locale === "it" ? "Il carrello è vuoto." : "Your cart is empty.",
    collections: locale === "ru" ? "Смотреть коллекции" : locale === "it" ? "Scopri le collezioni" : "View collections",
    bag: locale === "ru" ? "Корзина" : locale === "it" ? "Carrello" : "Cart",
    openDate: locale === "ru" ? "Дата открыта" : locale === "it" ? "Data da definire" : "Open date",
    openSlot: locale === "ru" ? "Время открыто" : locale === "it" ? "Orario da definire" : "Open slot",
    remove: locale === "ru" ? "Удалить" : locale === "it" ? "Rimuovi" : "Remove",
    qty: locale === "ru" ? "Количество" : locale === "it" ? "Quantità" : "Quantity",
    subtotal: locale === "ru" ? "Итог" : locale === "it" ? "Subtotale" : "Subtotal",
    checkout: locale === "ru" ? "Оформить заказ" : locale === "it" ? "Conferma ordine" : "Proceed to checkout",
    continue: locale === "ru" ? "Продолжить покупки" : locale === "it" ? "Continua lo shopping" : "Continue shopping",
    note:
      locale === "ru"
        ? "Доставка рассчитывается на следующем шаге по индексу и городу. Состав может отличаться от фото в зависимости от сезонности и наличия цветов."
        : locale === "it"
          ? "La consegna viene calcolata nel passaggio successivo in base a CAP e località. La composizione può differire dalle foto in base alla stagione e alla disponibilità dei fiori."
          : "Delivery is calculated in the next step by postal code and town. The composition may differ from the photos depending on the season and flower availability."
  };

  if (!items.length) {
    return (
      <section className="container-shell py-20 text-center">
        <h1 className="page-title">{copy.empty}</h1>
        <Link href={`/${locale}/shop`} className="button-primary mt-8">{copy.collections}</Link>
      </section>
    );
  }

  return (
    <section className="container-shell py-14">
      <h1 className="page-title">{copy.bag}</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5">
          {items.map((item) => (
            <article key={item.id} className="surface-panel grid grid-cols-[clamp(68px,24vw,110px)_minmax(0,1fr)] gap-3 rounded-[1.15rem] p-4 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:gap-4">
              <div className="row-span-2 aspect-[4/5] overflow-hidden rounded-xl border sm:row-span-1 border-[var(--border)]">
                <ProductImage src={item.image} alt={item.title} sizes="150px" />
              </div>
              <div>
                <h2 className="product-name">{item.title}</h2>
                <p className="mt-2 text-graphite">{formatCurrency(item.price)}</p>
                <p className="mt-4 text-sm text-graphite">
                  {item.deliveryDate || copy.openDate} / {item.deliveryTimeSlot || copy.openSlot}
                </p>
                <button className="min-h-11 text-xs uppercase tracking-[0.08em] hover:underline" onClick={() => removeItem(item.id)}>{copy.remove}</button>
              </div>
              <label className="col-start-2 grid h-fit gap-2 text-sm sm:col-start-auto">
                {copy.qty}
                <input className="field-shell min-h-11 w-24 px-3 py-2" type="number" min="1" value={item.quantity} onChange={(event) => updateQuantity(item.id, Number(event.target.value))} />
              </label>
            </article>
          ))}
        </div>
        <aside className="surface-panel h-fit rounded-[1.15rem] p-5">
          <div className="flex justify-between">
            <span>{copy.subtotal}</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <p className="mt-4 text-sm leading-6 text-graphite">
            {copy.note}
          </p>
          <Link href={`/${locale}/checkout`} className="button-primary mt-6 w-full">{copy.checkout}</Link>
          <Link href={`/${locale}/shop`} className="button-secondary mt-3 w-full">{copy.continue}</Link>
        </aside>
      </div>
    </section>
  );
}
