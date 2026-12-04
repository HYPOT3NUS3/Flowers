"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { UseFormRegisterReturn, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { checkoutSchema } from "@/lib/validation/schemas";
import { Locale } from "@/lib/localization/config";
import { formatCurrency } from "@/lib/localization/strings";
import { useCart, useCartTotals } from "@/components/cart/cart-store";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { formatDeliveryDate } from "@/lib/delivery/earliest-date";
import { useEarliestDeliveryDate } from "@/lib/delivery/use-earliest-delivery-date";

type CheckoutInput = z.input<typeof checkoutSchema>;
type CheckoutOutput = z.output<typeof checkoutSchema>;

const DATE_TOO_EARLY = "date_too_early";

/** `leadTimes`: preparation hours per product slug, from the catalogue (server side). */
export function CheckoutForm({ locale, leadTimes }: { locale: Locale; leadTimes: Record<string, number> }) {
  const tCheckout = useTranslations("checkout");
  const items = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);
  const { subtotal } = useCartTotals();
  const [delivery, setDelivery] = useState<{ available: boolean; deliveryFee?: number; zoneName?: string; minimumLeadTimeHours?: number; message?: string } | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [manualErrors, setManualErrors] = useState<Partial<Record<keyof CheckoutInput, string>>>({});
  const {
    register,
    getValues,
  } = useForm<CheckoutInput, unknown, CheckoutOutput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      anonymousDelivery: false,
      blankCard: false,
      anonymousSender: false,
      paymentMethod: "stripe"
    }
  });
  const total = useMemo(() => subtotal + (delivery?.deliveryFee || 0), [delivery, subtotal]);
  // Earliest delivery day: the LONGER of the slowest product's preparation time and the zone's notice time.
  const leadHours = Math.max(0, delivery?.minimumLeadTimeHours ?? 0, ...items.map((item) => leadTimes[item.slug] ?? 0));
  const minDate = useEarliestDeliveryDate(leadHours);
  const validationCopy: Partial<Record<keyof CheckoutInput, string>> = {
    customerName: locale === "ru" ? "Введите имя покупателя." : locale === "it" ? "Inserisci il nome del cliente." : "Enter the customer name.",
    customerEmail: locale === "ru" ? "Введите корректный email покупателя." : locale === "it" ? "Inserisci un'email cliente valida." : "Enter a valid customer email.",
    customerPhone: locale === "ru" ? "Введите телефон покупателя." : locale === "it" ? "Inserisci il telefono del cliente." : "Enter the customer telephone.",
    recipientName: locale === "ru" ? "Введите имя получателя." : locale === "it" ? "Inserisci il nome del destinatario." : "Enter the recipient name.",
    recipientPhone: locale === "ru" ? "Введите телефон получателя." : locale === "it" ? "Inserisci il telefono del destinatario." : "Enter the recipient telephone.",
    street: locale === "ru" ? "Введите улицу и номер дома." : locale === "it" ? "Inserisci via e numero civico." : "Enter the street address.",
    town: locale === "ru" ? "Введите город." : locale === "it" ? "Inserisci la località." : "Enter the town.",
    postalCode: locale === "ru" ? "Введите индекс." : locale === "it" ? "Inserisci il CAP." : "Enter the postal code.",
    deliveryDate: locale === "ru" ? "Выберите дату доставки." : locale === "it" ? "Scegli una data di consegna." : "Choose a delivery date.",
    deliveryTimeSlot: locale === "ru" ? "Выберите время доставки." : locale === "it" ? "Scegli una fascia oraria." : "Choose a delivery time slot.",
    terms: locale === "ru" ? "Подтвердите принятие условий." : locale === "it" ? "Conferma l'accettazione dei termini." : "Please accept the terms.",
    privacy: locale === "ru" ? "Подтвердите ознакомление с политикой конфиденциальности." : locale === "it" ? "Conferma di aver letto l'informativa privacy." : "Please acknowledge the privacy notice.",
    seasonalDisclaimer: locale === "ru" ? "Подтвердите сезонный дисклеймер." : locale === "it" ? "Conferma la nota stagionale." : "Please acknowledge the seasonal disclaimer."
  };
  const errorFor = (name: keyof CheckoutInput) => {
    if (name === "deliveryDate" && manualErrors.deliveryDate === DATE_TOO_EARLY && minDate) {
      return tCheckout("dateTooEarly", { date: formatDeliveryDate(minDate, locale) });
    }
    return manualErrors[name] ? validationCopy[name] || manualErrors[name] : undefined;
  };

  async function checkDelivery() {
    const { town, postalCode } = getValues();
    const response = await fetch("/api/delivery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ town, postalCode, locale })
    });
    setDelivery(await response.json());
  }

  async function onSubmit(values: CheckoutOutput) {
    setStatus("loading");
    try {
      const orderLines = items.map((item) =>
        `- ${item.title} x ${item.quantity} (${formatCurrency(item.price * item.quantity)})${item.deliveryDate ? `, ${item.deliveryDate}` : ""}${item.deliveryTimeSlot ? `, ${item.deliveryTimeSlot}` : ""}`
      );
      const message = [
        locale === "ru" ? "Здравствуйте! Хочу оформить заказ Flowers Boutique." : locale === "it" ? "Buongiorno! Vorrei confermare un ordine Flowers Boutique." : "Hello! I would like to place a Flowers Boutique order.",
        "",
        locale === "ru" ? "Состав заказа:" : locale === "it" ? "Ordine:" : "Order:",
        ...orderLines,
        "",
        `${locale === "ru" ? "Сумма" : locale === "it" ? "Totale" : "Total"}: ${formatCurrency(total)}`,
        delivery?.zoneName ? `${locale === "ru" ? "Доставка" : locale === "it" ? "Consegna" : "Delivery"}: ${delivery.zoneName}, ${formatCurrency(delivery.deliveryFee || 0)}` : "",
        "",
        `${locale === "ru" ? "Покупатель" : locale === "it" ? "Cliente" : "Customer"}: ${values.customerName}`,
        `Email: ${values.customerEmail}`,
        `${locale === "ru" ? "Телефон" : locale === "it" ? "Telefono" : "Phone"}: ${values.customerPhone}`,
        `${locale === "ru" ? "Получатель" : locale === "it" ? "Destinatario" : "Recipient"}: ${values.recipientName}`,
        `${locale === "ru" ? "Телефон получателя" : locale === "it" ? "Telefono destinatario" : "Recipient phone"}: ${values.recipientPhone}`,
        `${locale === "ru" ? "Адрес" : locale === "it" ? "Indirizzo" : "Address"}: ${values.street}, ${values.apartment || ""}, ${values.town}, ${values.postalCode}`,
        `${locale === "ru" ? "Дата и время" : locale === "it" ? "Data e orario" : "Date and time"}: ${values.deliveryDate}, ${values.deliveryTimeSlot}`,
        values.deliveryInstructions ? `${locale === "ru" ? "Инструкции" : locale === "it" ? "Istruzioni" : "Instructions"}: ${values.deliveryInstructions}` : "",
        values.conciergeContact ? `${locale === "ru" ? "Контакт на месте" : locale === "it" ? "Contatto in loco" : "On-site contact"}: ${values.conciergeContact}` : "",
        values.cardMessage ? `${locale === "ru" ? "Текст открытки" : locale === "it" ? "Messaggio biglietto" : "Card message"}: ${values.cardMessage}` : "",
        values.anonymousDelivery ? (locale === "ru" ? "Доставка анонимно." : locale === "it" ? "Consegna anonima." : "Anonymous delivery.") : "",
        values.anonymousSender ? (locale === "ru" ? "Отправитель анонимно." : locale === "it" ? "Mittente anonimo." : "Anonymous sender.") : ""
      ].filter(Boolean).join("\n");
      clearCart();
      window.location.assign(whatsappUrl(message));
    } catch {
      setStatus("error");
    }
  }

  function handleManualSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = checkoutSchema.safeParse(getValues());
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setManualErrors(
        Object.fromEntries(
          Object.entries(flattened).map(([key, value]) => [key, value?.[0]])
        ) as Partial<Record<keyof CheckoutInput, string>>
      );
      // Take the customer to the first field that needs attention (on phones the button is far below it).
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        first?.focus({ preventScroll: true });
      });
      return;
    }
    if (minDate && parsed.data.deliveryDate < minDate) {
      setManualErrors({ deliveryDate: DATE_TOO_EARLY });
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        first?.focus({ preventScroll: true });
      });
      return;
    }
    setManualErrors({});
    void onSubmit(parsed.data);
  }

  const copy = {
    empty: locale === "ru" ? "Добавьте композиции перед оформлением." : locale === "it" ? "Aggiungi composizioni prima della conferma ordine." : "Add arrangements before checkout.",
    customer: locale === "ru" ? "Покупатель" : locale === "it" ? "Cliente" : "Customer",
    recipient: locale === "ru" ? "Получатель" : locale === "it" ? "Destinatario" : "Recipient",
    delivery: locale === "ru" ? "Доставка" : locale === "it" ? "Consegna" : "Delivery",
    gift: locale === "ru" ? "Открытка и подтверждение" : locale === "it" ? "Biglietto e conferma" : "Gift and confirmation",
    name: locale === "ru" ? "Имя" : locale === "it" ? "Nome" : "Name",
    email: "Email",
    phone: locale === "ru" ? "Телефон / WhatsApp" : locale === "it" ? "Telefono / WhatsApp" : "Phone / WhatsApp",
    recipientName: locale === "ru" ? "Имя получателя" : locale === "it" ? "Nome destinatario" : "Recipient name",
    recipientPhone: locale === "ru" ? "Телефон получателя" : locale === "it" ? "Telefono destinatario" : "Recipient phone",
    anonymousDelivery: locale === "ru" ? "Анонимная доставка" : locale === "it" ? "Consegna anonima" : "Anonymous delivery",
    street: locale === "ru" ? "Улица и номер дома" : locale === "it" ? "Via e numero civico" : "Street address",
    apartment: locale === "ru" ? "Квартира, вилла или отель" : locale === "it" ? "Appartamento, villa o hotel" : "Apartment, villa or hotel",
    town: locale === "ru" ? "Город" : locale === "it" ? "Località" : "Town",
    postalCode: locale === "ru" ? "Индекс / CAP" : locale === "it" ? "CAP" : "Postal code",
    date: locale === "ru" ? "Дата доставки" : locale === "it" ? "Data di consegna" : "Delivery date",
    time: locale === "ru" ? "Время доставки" : locale === "it" ? "Fascia oraria" : "Delivery time slot",
    choose: locale === "ru" ? "Выберите" : locale === "it" ? "Scegli" : "Choose",
    appointment: locale === "ru" ? "По договоренности" : locale === "it" ? "Su appuntamento" : "By appointment",
    instructions: locale === "ru" ? "Комментарий к доставке" : locale === "it" ? "Istruzioni di consegna" : "Delivery instructions",
    concierge: locale === "ru" ? "Контакт консьержа или виллы" : locale === "it" ? "Contatto concierge o villa" : "Hotel concierge or villa contact",
    calculate: locale === "ru" ? "Рассчитать доставку" : locale === "it" ? "Calcola consegna" : "Calculate delivery",
    card: locale === "ru" ? "Текст для открытки" : locale === "it" ? "Messaggio per il biglietto" : "Complimentary card message",
    blankCard: locale === "ru" ? "Оставить открытку пустой" : locale === "it" ? "Lascia il biglietto vuoto" : "Leave the card blank",
    anonymousSender: locale === "ru" ? "Анонимный отправитель" : locale === "it" ? "Mittente anonimo" : "Anonymous sender",
    terms: locale === "ru" ? "Я принимаю условия." : locale === "it" ? "Accetto i termini." : "I accept the terms.",
    privacy: locale === "ru" ? "Я ознакомлен(а) с политикой конфиденциальности." : locale === "it" ? "Ho letto l'informativa privacy." : "I acknowledge the privacy notice.",
    seasonal: locale === "ru" ? "Я понимаю, что состав букета может отличаться от фото в зависимости от сезонности и наличия цветов." : locale === "it" ? "Confermo che la composizione può differire dalle foto in base alla stagione e alla disponibilità dei fiori." : "I understand the composition may differ from the photos depending on the season and flower availability.",
    order: locale === "ru" ? "Заказ" : locale === "it" ? "Ordine" : "Order",
    subtotal: locale === "ru" ? "Сумма" : locale === "it" ? "Subtotale" : "Subtotal",
    total: locale === "ru" ? "Итого" : locale === "it" ? "Totale" : "Total",
    send: locale === "ru" ? "Отправить в WhatsApp" : locale === "it" ? "Invia su WhatsApp" : "Send to WhatsApp",
    success: locale === "ru" ? "Заказ подготовлен для WhatsApp." : locale === "it" ? "Ordine preparato per WhatsApp." : "Order prepared for WhatsApp.",
    error: locale === "ru" ? "Не удалось подготовить заказ. Попробуйте еще раз." : locale === "it" ? "Impossibile preparare l'ordine. Riprova." : "Failed to prepare the order. Please try again."
  };
  const field = "w-full field-shell px-3 py-3 text-sm";
  const sectionTitle = "checkout-heading";

  if (!items.length) {
    return (
      <div className="border-t border-[var(--border)] pt-8">
        <p className="text-lg text-graphite">{copy.empty}</p>
        <a href={`/${locale}/shop`} className="button-primary mt-6 w-full sm:w-auto">
          {locale === "ru" ? "Смотреть коллекции" : locale === "it" ? "Scopri le collezioni" : "View collections"}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleManualSubmit} className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-8">
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.customer}</h2>
          <Input label={copy.name} error={errorFor("customerName")} className={field} props={register("customerName")} />
          <Input label={copy.email} error={errorFor("customerEmail")} className={field} props={register("customerEmail")} />
          <Input label={copy.phone} error={errorFor("customerPhone")} className={field} props={register("customerPhone")} />
        </section>
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.recipient}</h2>
          <Input label={copy.recipientName} error={errorFor("recipientName")} className={field} props={register("recipientName")} />
          <Input label={copy.recipientPhone} error={errorFor("recipientPhone")} className={field} props={register("recipientPhone")} />
          <Checkbox label={copy.anonymousDelivery} props={register("anonymousDelivery")} />
        </section>
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.delivery}</h2>
          <Input label={copy.street} error={errorFor("street")} className={field} props={register("street")} />
          <Input label={copy.apartment} error={errorFor("apartment")} className={field} props={register("apartment")} />
          {/* A changed address makes the last delivery quote (fee and notice time) stale. */}
          <Input label={copy.town} error={errorFor("town")} className={field} props={register("town", { onChange: () => setDelivery(null) })} />
          <Input label={copy.postalCode} error={errorFor("postalCode")} className={field} props={register("postalCode", { onChange: () => setDelivery(null) })} />
          <Input
            label={copy.date}
            type="date"
            min={minDate}
            hint={minDate ? tCheckout("earliestDate", { date: formatDeliveryDate(minDate, locale) }) : undefined}
            error={errorFor("deliveryDate")}
            className={field}
            props={register("deliveryDate")}
          />
          <label className="grid gap-2 text-sm">
            {copy.time}
            <select className={field} {...register("deliveryTimeSlot")}>
              <option value="">{copy.choose}</option>
              <option>10:00-12:00</option>
              <option>12:00-15:00</option>
              <option>15:00-18:00</option>
              <option>{copy.appointment}</option>
            </select>
            {errorFor("deliveryTimeSlot") ? <span className="text-xs text-red-700">{errorFor("deliveryTimeSlot")}</span> : null}
          </label>
          <Input label={copy.instructions} error={errorFor("deliveryInstructions")} className={field} props={register("deliveryInstructions")} />
          <Input label={copy.concierge} error={errorFor("conciergeContact")} className={field} props={register("conciergeContact")} />
          <button type="button" className="button-secondary md:col-span-2" onClick={checkDelivery}>{copy.calculate}</button>
          {delivery ? (
            <p className="md:col-span-2 text-sm text-graphite">
              {delivery.available ? `${delivery.zoneName}: ${formatCurrency(delivery.deliveryFee || 0)}` : delivery.message}
            </p>
          ) : null}
        </section>
        <section className="checkout-block grid gap-4">
          <h2 className={sectionTitle}>{copy.gift}</h2>
          <textarea className={`${field} min-h-28`} placeholder={copy.card} {...register("cardMessage")} />
          <Checkbox label={copy.blankCard} props={register("blankCard")} />
          <Checkbox label={copy.anonymousSender} props={register("anonymousSender")} />
          <div className="grid gap-2 text-sm text-graphite">
            <p>{locale === "ru" ? "После отправки откроется WhatsApp с готовым текстом заказа. Оплату и детали мы подтвердим в переписке." : locale === "it" ? "Dopo l'invio si aprirà WhatsApp con il riepilogo dell'ordine. Confermeremo pagamento e dettagli in chat." : "After sending, WhatsApp opens with your order summary. Payment and details will be confirmed in chat."}</p>
          </div>
          <Checkbox label={copy.terms} props={register("terms")} error={errorFor("terms")} />
          <Checkbox label={copy.privacy} props={register("privacy")} error={errorFor("privacy")} />
          <Checkbox label={copy.seasonal} props={register("seasonalDisclaimer")} error={errorFor("seasonalDisclaimer")} />
        </section>
      </div>
      <aside className="h-fit rounded-[0.6rem] bg-porcelain p-5 md:sticky md:top-28 md:p-7">
        <h2 className="checkout-heading">{copy.order}</h2>
        <div className="mt-5 grid gap-3 text-sm">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <span>{item.title} x {item.quantity}</span>
              <span>{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-[var(--border)] pt-5">
          <div className="flex justify-between"><span>{copy.subtotal}</span><strong>{formatCurrency(subtotal)}</strong></div>
          <div className="mt-2 flex justify-between"><span>{copy.delivery}</span><strong>{delivery?.available ? formatCurrency(delivery.deliveryFee ?? 0) : "-"}</strong></div>
          <div className="mt-4 flex justify-between text-lg"><span>{copy.total}</span><strong>{formatCurrency(total)}</strong></div>
        </div>
        <button className="button-primary mt-6 w-full" disabled={status === "loading"}>{status === "loading" ? "..." : copy.send}</button>
        {status === "success" ? <p className="mt-4 text-sm text-graphite">{copy.success}</p> : null}
        {status === "error" ? <p className="mt-4 text-sm text-red-700">{copy.error}</p> : null}
        {Object.keys(manualErrors).length > 0 ? (
          <p role="alert" className="mt-4 text-sm text-red-700">
            {locale === "ru" ? "Заполните отмеченные поля выше." : locale === "it" ? "Completa i campi evidenziati qui sopra." : "Please complete the highlighted fields above."}
          </p>
        ) : null}
      </aside>
    </form>
  );
}

function Input({ label, props, error, hint, min, className, type = "text" }: { label: string; props: UseFormRegisterReturn; error?: string; hint?: string; min?: string; className: string; type?: string }) {
  const noteId = `${props.name}-note`;
  const note = error || hint;
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <input type={type} min={min} className={className} aria-invalid={error ? true : undefined} aria-describedby={note ? noteId : undefined} {...props} />
      {hint && !error ? <span id={noteId} className="text-xs text-graphite">{hint}</span> : null}
      {error ? <span id={noteId} className="text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

function Checkbox({ label, props, error }: { label: string; props: UseFormRegisterReturn; error?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1" aria-invalid={error ? true : undefined} {...props} />
      <span>{label}{error ? <span className="block text-xs text-red-700">{error}</span> : null}</span>
    </label>
  );
}
