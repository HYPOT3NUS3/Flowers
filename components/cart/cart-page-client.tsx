"use client";

import Link from "next/link";
import { Locale } from "@/lib/localization/config";
import { formatCurrency } from "@/lib/localization/strings";
import { formatDeliveryDate } from "@/lib/delivery/earliest-date";
import { timeSlotLabel } from "@/lib/delivery/time-slots";
import { ProductImage } from "@/components/ui/product-image";
import { useCart, useCartTotals } from "./cart-store";
import { QuantityStepper } from "./quantity-stepper";

export function CartPageClient({ locale }: { locale: Locale }) {
  const { items, removeItem, updateQuantity } = useCart();
  const { subtotal } = useCartTotals();
  const copy = {
    empty: locale === "ru" ? "Корзина пуста." : locale === "it" ? "Il carrello è vuoto." : "Your bag is empty.",
    collections: locale === "ru" ? "Смотреть коллекции" : locale === "it" ? "Scopri le collezioni" : "View collections",
    bag: locale === "ru" ? "Корзина" : locale === "it" ? "Carrello" : "Bag",
    remove: locale === "ru" ? "Удалить" : locale === "it" ? "Rimuovi" : "Remove",
    dateLater: locale === "ru" ? "Дата: выберете на следующем шаге" : locale === "it" ? "Data: da scegliere nel prossimo passaggio" : "Date: choose in the next step",
    qty: locale === "ru" ? "Количество" : locale === "it" ? "Quantità" : "Quantity",
    subtotal: locale === "ru" ? "Итого" : locale === "it" ? "Subtotale" : "Subtotal",
    checkout: locale === "ru" ? "Оформить заявку" : locale === "it" ? "Continua con la richiesta" : "Continue to request",
    continue: locale === "ru" ? "Продолжить покупки" : locale === "it" ? "Continua lo shopping" : "Continue shopping",
    note:
      locale === "ru"
        ? "Это сумма по каталогу. Наличие цветов, итоговую стоимость и доставку мы подтвердим в WhatsApp после вашей заявки."
        : locale === "it"
          ? "È il totale da catalogo. Disponibilità dei fiori, prezzo finale e consegna li confermiamo su WhatsApp dopo la tua richiesta."
          : "This is the catalogue total. We confirm flower availability, the final price and delivery on WhatsApp after your request."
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
                <h2 className="product-card-name">{item.title}</h2>
                <p className="mt-2 text-graphite">{formatCurrency(item.price, locale)}</p>
                {/* Added from the shop grid there is no date yet: say where it is chosen instead of showing nothing. */}
                <p className="mt-4 text-sm text-graphite">
                  {item.deliveryDate || item.deliveryTimeSlot
                    ? [item.deliveryDate && formatDeliveryDate(item.deliveryDate, locale), timeSlotLabel(item.deliveryTimeSlot, locale)].filter(Boolean).join(" · ")
                    : copy.dateLater}
                </p>
                <button className="min-h-11 text-xs uppercase tracking-[0.08em] hover:underline" onClick={() => removeItem(item.id)}>{copy.remove}</button>
              </div>
              <div className="col-start-2 grid h-fit gap-2 text-sm sm:col-start-auto">
                <span aria-hidden="true">{copy.qty}</span>
                <QuantityStepper value={item.quantity} onChange={(next) => updateQuantity(item.id, next)} locale={locale} label={`${copy.qty}: ${item.title}`} />
              </div>
            </article>
          ))}
        </div>
        <aside className="surface-panel h-fit rounded-[1.15rem] p-5">
          <div className="flex justify-between">
            <span>{copy.subtotal}</span>
            <strong>{formatCurrency(subtotal, locale)}</strong>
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
