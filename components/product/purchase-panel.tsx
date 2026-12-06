"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Flower2, MessageCircle, Ruler, Truck } from "lucide-react";
import { isBespokeProduct, Product } from "@/content/products/types";
import { siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { formatCurrency, text } from "@/lib/localization/strings";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { useCart } from "@/components/cart/cart-store";
import { formatDeliveryDate } from "@/lib/delivery/earliest-date";
import { useEarliestDeliveryDate } from "@/lib/delivery/use-earliest-delivery-date";
import { orderLeadHours } from "@/lib/delivery/lead-time";
import { timeSlots } from "@/lib/delivery/time-slots";
import { QuantityStepper } from "@/components/cart/quantity-stepper";

export function PurchasePanel({ product, locale }: { product: Product; locale: Locale }) {
  const addItem = useCart((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState("");
  const minDate = useEarliestDeliveryDate(orderLeadHours([product.minimumLeadTimeHours]));
  const [dateError, setDateError] = useState(false);
  const tProduct = useTranslations("product");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState("");
  const [pastBuy, setPastBuy] = useState(false);
  const [footerNear, setFooterNear] = useState(false);
  const buyRef = useRef<HTMLButtonElement>(null);
  const title = text(product.title, locale);
  const isBespoke = isBespokeProduct(product);
  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const optional = t("необязательно", "optional", "facoltativo");
  const buyLabel = isBespoke ? t("Отправить запрос", "Send a request", "Invia una richiesta") : t("Добавить в корзину", "Add to bag", "Aggiungi al carrello");

  // Phones: a buy bar with the price appears only once the main button has been scrolled
  // past (above the screen), and steps aside again when the footer comes near, so it never
  // covers the description on first load or the last lines of the page.
  useEffect(() => {
    const node = buyRef.current;
    if (!node) return;
    const buyObserver = new IntersectionObserver(([entry]) =>
      setPastBuy(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    );
    buyObserver.observe(node);
    const footer = document.querySelector(".site-footer");
    const footerObserver = new IntersectionObserver(([entry]) => setFooterNear(entry.isIntersecting), {
      rootMargin: "0px 0px 96px 0px"
    });
    if (footer) footerObserver.observe(footer);
    return () => {
      buyObserver.disconnect();
      footerObserver.disconnect();
    };
  }, []);
  const barVisible = pastBuy && !footerNear;

  function buy() {
    if (isBespoke) {
      window.location.assign(`/${locale}/contact?product=${product.slug}`);
      return;
    }
    // Typed dates can skip the picker's limit, so check again before adding.
    if (deliveryDate && minDate && deliveryDate < minDate) {
      setDateError(true);
      // The tap may come from the bottom buy bar, far from the field: bring the field and its message into view.
      const field = document.getElementById("product-delivery-date");
      field?.scrollIntoView({ block: "center", behavior: "smooth" });
      field?.focus({ preventScroll: true });
      return;
    }
    addItem({
      id: `${product.id}-${deliveryDate || "open"}-${deliveryTimeSlot || "open"}`,
      slug: product.slug,
      title,
      price: product.exactPrice,
      image: product.images[0],
      quantity,
      deliveryDate,
      deliveryTimeSlot
    });
  }

  // How much notice this arrangement needs, said plainly next to "Ready / Made to order".
  const leadHours = product.minimumLeadTimeHours;
  const leadDays = Math.ceil(leadHours / 24);
  const leadNotice =
    leadHours <= 24
      ? t("заказ за 24 часа", "order 24 hours ahead", "ordina con 24 ore di anticipo")
      : leadHours < 48
        ? t(`заказ за ${leadHours} часов`, `order ${leadHours} hours ahead`, `ordina con ${leadHours} ore di anticipo`)
        : t(`заказ за ${leadDays} ${leadDays >= 5 ? "дней" : "дня"}`, `order ${leadDays} days ahead`, `ordina con ${leadDays} giorni di anticipo`);
  const size = text(product.sizeDescription, locale);
  const composition = text(product.flowerComposition, locale);

  const details: [string, string][] = [
    [
      t("Как проходит заказ", "How ordering works", "Come funziona l'ordine"),
      t(
        "Добавьте композицию в корзину и отправьте заявку. Мы ответим в WhatsApp, подтвердим наличие цветов, размер, дату и стоимость доставки. После подтверждения готовим и доставляем.",
        "Add the arrangement to the bag and send the request. We reply on WhatsApp to confirm the flowers available, the size, the date and the delivery fee. Once confirmed, we prepare and deliver.",
        "Aggiungi la composizione al carrello e invia la richiesta. Ti rispondiamo su WhatsApp per confermare i fiori disponibili, la dimensione, la data e il costo della consegna. Dopo la conferma prepariamo e consegniamo."
      )
    ],
    [t("Уход", "Care", "Cura"), text(product.careInstructions, locale)],
    [t("Сезонность", "Seasonal note", "Stagionalità"), text(product.seasonalDisclaimer, locale)]
  ];

  return (
    <div className="px-4 pt-6 md:sticky md:top-28 md:px-0 md:pt-0">
      <nav aria-label={t("Навигационная цепочка", "Breadcrumb", "Percorso di navigazione")} className="text-sm text-graphite">
        <Link href={`/${locale}/shop`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{t("Коллекции", "Collections", "Collezioni")}</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span className="text-ink">{title}</span>
      </nav>
      <h1 className="page-title mt-1">{title}</h1>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-2xl tabular-nums">{formatCurrency(product.exactPrice, locale)}</span>
        <span className="text-sm text-graphite">
          {product.madeToOrder ? t("Под заказ", "Made to order", "Su ordinazione") : t("Готово к заказу", "Ready to order", "Pronto da ordinare")}
          {" · "}
          {leadNotice}
        </span>
      </p>
      <p className="mt-5 max-w-[52ch] text-lg leading-8 text-graphite">{text(product.shortDescription, locale)}</p>

      <div className="mt-8 grid grid-cols-2 items-start gap-3">
        <label className="col-span-2 grid gap-1.5 text-sm">
          <span>{t("Дата доставки", "Delivery date", "Data di consegna")} <span className="text-graphite">({optional})</span></span>
          <input
            id="product-delivery-date"
            className="field-shell min-h-11 w-full min-w-0 px-3 text-base"
            type="date"
            min={minDate}
            value={deliveryDate}
            aria-invalid={dateError || undefined}
            aria-describedby={dateError ? "product-date-error" : undefined}
            onChange={(event) => {
              setDeliveryDate(event.target.value);
              setDateError(false);
            }}
          />
          {dateError && minDate ? (
            <span id="product-date-error" role="alert" className="text-xs text-red-700">
              {tProduct("dateTooEarly", { date: formatDeliveryDate(minDate, locale) })}
            </span>
          ) : null}
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm">
          <span>{t("Время", "Time", "Orario")} <span className="text-graphite">({optional})</span></span>
          <select className="field-shell min-h-11 w-full min-w-0 px-3 text-base" value={deliveryTimeSlot} onChange={(event) => setDeliveryTimeSlot(event.target.value)}>
            <option value="">{t("Выберите", "Choose", "Scegli")}</option>
            {timeSlots.map((slot) => <option key={slot.id} value={slot.id}>{text(slot.label, locale)}</option>)}
          </select>
        </label>
        <div className="grid min-w-0 gap-1.5 text-sm">
          <span aria-hidden="true">{t("Количество", "Quantity", "Quantità")}</span>
          <QuantityStepper value={quantity} onChange={setQuantity} locale={locale} label={t("Количество", "Quantity", "Quantità")} />
        </div>
      </div>
      <button ref={buyRef} className="button-primary mt-5 w-full" onClick={buy}>{buyLabel}</button>
      {isBespoke ? null : (
        <p className="mt-3 text-center text-sm text-graphite">
          {t("Сейчас ничего не оплачивается: мы подтвердим заявку в WhatsApp.", "No payment now: we confirm your request on WhatsApp.", "Nessun pagamento ora: confermiamo la richiesta su WhatsApp.")}
        </p>
      )}

      <ul className="mt-6 grid gap-3 border-y border-[var(--border)] py-5 text-sm text-graphite">
        <li className="flex items-center gap-3"><Truck size={18} strokeWidth={1.5} className="shrink-0 text-toile" aria-hidden="true" />{text(siteSettings.announcement, locale)}</li>
        {composition ? (
          <li className="flex items-start gap-3">
            <Flower2 size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-toile" aria-hidden="true" />
            <span><span className="text-ink">{t("Состав", "Composition", "Composizione")}:</span> {composition}</span>
          </li>
        ) : null}
        <li className="flex items-start gap-3">
          <Ruler size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-toile" aria-hidden="true" />
          {/* The size comes from the product data; without one, it is agreed on WhatsApp. */}
          {size ? (
            <span><span className="text-ink">{t("Размер", "Size", "Dimensioni")}:</span> {size}</span>
          ) : (
            t("Размер композиции согласуем индивидуально в WhatsApp.", "The size is agreed individually on WhatsApp.", "La dimensione della composizione si concorda su WhatsApp.")
          )}
        </li>
        <li>
          <a href={whatsappUrl(t(`Здравствуйте! У меня вопрос о композиции «${title}».`, `Hello! I have a question about “${title}”.`, `Buongiorno! Ho una domanda sulla composizione «${title}».`))} className="flex min-h-11 items-center gap-3 text-ink underline-offset-4 hover:underline">
            <MessageCircle size={18} strokeWidth={1.5} className="shrink-0 text-toile" aria-hidden="true" />
            {t("Есть вопрос? Напишите в WhatsApp", "A question? Ask us on WhatsApp", "Una domanda? Scrivici su WhatsApp")}
          </a>
        </li>
      </ul>

      <div className="mt-2">
        {details.map(([heading, body], index) => (
          <details key={heading} className="product-detail border-b border-[var(--border)]" open={index === 0}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl font-medium">
              {heading}
              <span aria-hidden="true" className="detail-icon text-toile" />
            </summary>
            <p className="pb-5 text-[0.95rem] leading-7 text-graphite">{body}</p>
          </details>
        ))}
      </div>

      <div className="product-buy-bar md:hidden" data-visible={barVisible} aria-hidden={!barVisible}>
        <span className="text-base font-medium tabular-nums text-ink">{formatCurrency(product.exactPrice, locale)}</span>
        <button className="button-primary flex-1 !min-h-11" tabIndex={barVisible ? 0 : -1} onClick={buy}>{buyLabel}</button>
      </div>
    </div>
  );
}
