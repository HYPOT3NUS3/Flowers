"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { CheckoutInput, CheckoutOutput, limits, validateCheckout } from "@/lib/validation/schemas";
import { Locale } from "@/lib/localization/config";
import { formatCurrency, text } from "@/lib/localization/strings";
import { deliveryTowns, OTHER_TOWN } from "@/content/delivery/zones";
import { BagNotice } from "@/components/cart/bag-notice";
import { useCart, useCartTotals } from "@/components/cart/cart-store";
import { CheckboxField, Field, FoldedFields, SelectField, TextAreaField } from "@/components/forms/fields";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { formatDeliveryDate, isDeliveryDateAllowed, isSlotAllowed, latestDeliveryDate } from "@/lib/delivery/earliest-date";
import { isAddressContradictory } from "@/lib/delivery/find-zone";
import { useEarliestDeliveryDate } from "@/lib/delivery/use-earliest-delivery-date";
import { orderLeadHours } from "@/lib/delivery/lead-time";
import { timeSlotLabel, timeSlots } from "@/lib/delivery/time-slots";
import { saveLastRequest } from "@/lib/checkout/last-request";

type FieldName = keyof CheckoutInput;

const pick = (locale: Locale, ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

function focusFirstInvalid() {
  // Take the customer to the first field that needs attention (on phones the button is far below it).
  requestAnimationFrame(() => {
    const first = document.querySelector<HTMLElement>('form [aria-invalid="true"]');
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    first?.focus({ preventScroll: true });
  });
}

const noSubscribe = () => () => {};

/** The bag lives in this browser only, so the form waits for it instead of rendering an empty bag on the server. */
export function CheckoutForm(props: { locale: Locale; leadTimes: Record<string, number> }) {
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  return ready ? <CheckoutFormInner {...props} /> : <div className="min-h-[60vh]" aria-hidden="true" />;
}

/**
 * An order REQUEST sent through WhatsApp, in three short steps: where and when, for whom, your contacts.
 * Flowers, final price, delivery fee, date and time are agreed with the studio in the chat, so nothing
 * here is charged or calculated automatically. `leadTimes`: preparation hours per product slug.
 */
function CheckoutFormInner({ locale, leadTimes }: { locale: Locale; leadTimes: Record<string, number> }) {
  const tCheckout = useTranslations("checkout");
  const items = useCart((state) => state.items);
  const router = useRouter();
  const { subtotal } = useCartTotals();
  const [invalid, setInvalid] = useState<FieldName[]>([]);
  const { register, getValues, control } = useForm<CheckoutInput, unknown, CheckoutOutput>({
    defaultValues: { selfRecipient: false, anonymousSender: false, town: "", deliveryDate: "", deliveryTimeSlot: "" }
  });
  const [selfRecipient, town, postalCode, deliveryDate, deliveryTimeSlot] = useWatch({
    control,
    name: ["selfRecipient", "town", "postalCode", "deliveryDate", "deliveryTimeSlot"]
  });
  // Same rule as the product page and the server: products and, once the address is known, its zone.
  const leadHours = orderLeadHours(items.map((item) => leadTimes[item.slug] ?? 0), { town, postalCode });
  const minDate = useEarliestDeliveryDate(leadHours);
  const dayIsFine = Boolean(deliveryDate) && isDeliveryDateAllowed(deliveryDate, leadHours);
  const slotAllowed = (id: string) => !dayIsFine || isSlotAllowed(deliveryDate, id, leadHours);

  // Another answer can settle an error: the recipient's fields close, or the new town needs less notice.
  const openErrors = invalid.filter((name) => {
    if (name === "recipientName" || name === "recipientPhone") return !selfRecipient;
    if (name === "otherTown") return town === OTHER_TOWN;
    if (name === "deliveryDate") return !dayIsFine;
    return true;
  });

  const errorText: Partial<Record<FieldName, string>> = {
    customerName: pick(locale, "Введите ваше имя.", "Enter your name.", "Inserisci il tuo nome."),
    customerEmail: pick(locale, "Проверьте email.", "Check the email address.", "Controlla l'indirizzo email."),
    customerPhone: pick(locale, "Введите ваш телефон.", "Enter your telephone.", "Inserisci il tuo telefono."),
    recipientName: pick(locale, "Введите имя получателя.", "Enter the recipient's name.", "Inserisci il nome del destinatario."),
    recipientPhone: pick(locale, "Введите телефон получателя.", "Enter the recipient's telephone.", "Inserisci il telefono del destinatario."),
    street: pick(locale, "Введите улицу и номер дома.", "Enter the street address.", "Inserisci via e numero civico."),
    town: pick(locale, "Выберите город.", "Choose the town.", "Scegli la località."),
    otherTown: pick(locale, "Напишите город.", "Enter the town.", "Scrivi la località."),
    deliveryDate: pick(locale, "Выберите желаемую дату.", "Choose a preferred date.", "Scegli una data preferita."),
    deliveryTimeSlot: pick(locale, "Выберите желаемое время.", "Choose a preferred time.", "Scegli un orario preferito."),
    terms: pick(locale, "Подтвердите согласие с условиями.", "Please accept the terms.", "Accetta i termini per continuare.")
  };
  const errorFor = (name: FieldName) => {
    // A time that became too early after the day or town changed is said at once, not only on sending.
    if (name === "deliveryTimeSlot" && deliveryTimeSlot && !slotAllowed(deliveryTimeSlot)) return tCheckout("timeTooEarly");
    if (!openErrors.includes(name)) return undefined;
    if (name === "deliveryDate" && deliveryDate && minDate) {
      return deliveryDate < minDate
        ? tCheckout("dateTooEarly", { date: formatDeliveryDate(minDate, locale) })
        : pick(locale, "Проверьте год.", "Check the year.", "Controlla l'anno.");
    }
    return errorText[name] ?? pick(locale, "Проверьте это поле.", "Check this field.", "Controlla questo campo.");
  };

  function buildMessage(values: CheckoutOutput) {
    const orderLines = items.map((item) => `- ${item.title} × ${item.quantity} (${formatCurrency(item.price * item.quantity, locale)})`);
    const recipientLines = values.selfRecipient
      ? [pick(locale, "Получатель: я сам(а)", "Recipient: myself", "Destinatario: io")]
      : [
          `${pick(locale, "Получатель", "Recipient", "Destinatario")}: ${values.recipientName}`,
          `${pick(locale, "Телефон получателя", "Recipient phone", "Telefono destinatario")}: ${values.recipientPhone}`
        ];
    const listedTown = deliveryTowns.find((item) => item.id === values.town);
    const townName = listedTown ? text(listedTown.label, locale) : values.otherTown;
    const address = [values.street, values.apartment, townName, values.postalCode].filter(Boolean).join(", ");
    return [
      pick(locale, "Здравствуйте! Хочу заказать в Flowers Boutique:", "Hello! I would like to order from Flowers Boutique:", "Buongiorno! Vorrei ordinare da Flowers Boutique:"),
      "",
      ...orderLines,
      `${pick(locale, "Сумма по каталогу", "Catalogue total", "Totale da catalogo")}: ${formatCurrency(subtotal, locale)}`,
      pick(locale, "Прошу подтвердить наличие цветов, итоговую стоимость и доставку.", "Please confirm flower availability, the final price and delivery.", "Vi chiedo di confermare disponibilità dei fiori, prezzo finale e consegna."),
      "",
      `${pick(locale, "Желаемые дата и время", "Preferred date and time", "Data e orario preferiti")}: ${formatDeliveryDate(values.deliveryDate, locale)}, ${timeSlotLabel(values.deliveryTimeSlot, locale)}`,
      `${pick(locale, "Адрес", "Address", "Indirizzo")}: ${address}`,
      values.deliveryInstructions ? `${pick(locale, "Комментарий", "Notes", "Note")}: ${values.deliveryInstructions}` : null,
      values.conciergeContact ? `${pick(locale, "Контакт на месте", "On-site contact", "Contatto in loco")}: ${values.conciergeContact}` : null,
      "",
      ...recipientLines,
      `${pick(locale, "Текст открытки", "Card message", "Messaggio biglietto")}: ${values.cardMessage || pick(locale, "без текста", "none", "nessuno")}`,
      values.anonymousSender && !values.selfRecipient ? pick(locale, "Не называть отправителя.", "Please do not name the sender.", "Non dire chi invia.") : null,
      "",
      `${pick(locale, "Имя", "Name", "Nome")}: ${values.customerName}`,
      `${pick(locale, "Телефон", "Phone", "Telefono")}: ${values.customerPhone}`,
      values.customerEmail ? `Email: ${values.customerEmail}` : null
    ].filter((line): line is string => line !== null).join("\n").trim();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = getValues();
    const result = validateCheckout(values);
    const wrong = new Set("invalid" in result ? result.invalid : []);
    // The clock moves while the form is open, so the notice is checked again at the moment of sending.
    if (!isDeliveryDateAllowed(values.deliveryDate, leadHours)) wrong.add("deliveryDate");
    else if (!isSlotAllowed(values.deliveryDate, values.deliveryTimeSlot, leadHours)) wrong.add("deliveryTimeSlot");
    setInvalid([...wrong]);
    if (wrong.size || !("data" in result)) {
      focusFirstInvalid();
      return;
    }
    const message = buildMessage(result.data);
    // WhatsApp opens in a new tab (or the app) and this tab moves on to the last-step page, which
    // shows the message, offers WhatsApp again and keeps the bag until the customer says it was sent.
    saveLastRequest({ message, items, sentAt: Date.now() });
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
    router.push(`/${locale}/order-success`);
  }

  const optional = (label: string) => <>{label} <span className="font-normal text-graphite">({pick(locale, "необязательно", "optional", "facoltativo")})</span></>;
  const copy = {
    empty: pick(locale, "Добавьте композиции, чтобы отправить заказ.", "Add arrangements to send an order.", "Aggiungi composizioni per inviare l'ordine."),
    collections: pick(locale, "Смотреть коллекции", "View collections", "Scopri le collezioni"),
    how: pick(
      locale,
      "Это заявка, а не оплата. Откроется WhatsApp с готовым текстом: мы подтвердим цветы, стоимость и доставку, и только потом договоримся об оплате.",
      "This is a request, not a payment. WhatsApp opens with the text ready: we confirm the flowers, price and delivery, and only then arrange payment.",
      "Questa è una richiesta, non un pagamento. Si apre WhatsApp con il testo pronto: confermiamo fiori, prezzo e consegna, e solo dopo concordiamo il pagamento."
    ),
    whereWhen: pick(locale, "Куда и когда", "Where and when", "Dove e quando"),
    forWhom: pick(locale, "Для кого", "For whom", "Per chi"),
    contacts: pick(locale, "Ваши контакты", "Your contacts", "I tuoi contatti"),
    name: pick(locale, "Имя", "Name", "Nome"),
    phone: pick(locale, "Телефон или WhatsApp", "Telephone or WhatsApp", "Telefono o WhatsApp"),
    selfRecipient: pick(locale, "Получатель — я", "I am the recipient", "Il destinatario sono io"),
    recipientName: pick(locale, "Имя получателя", "Recipient's name", "Nome del destinatario"),
    recipientPhone: pick(locale, "Телефон получателя", "Recipient's phone", "Telefono del destinatario"),
    town: pick(locale, "Город", "Town", "Località"),
    anotherTown: pick(locale, "Другой город", "Another town", "Un'altra località"),
    otherTown: pick(locale, "Какой город?", "Which town?", "Quale località?"),
    otherTownHint: pick(locale, "Мы подтвердим в WhatsApp, сможем ли доставить и когда.", "We confirm on WhatsApp whether and when we can deliver there.", "Confermiamo su WhatsApp se e quando possiamo consegnare."),
    townMismatch: pick(locale, "Индекс относится к другому городу. Мы уточним адрес в WhatsApp.", "The postal code belongs to another town. We will check the address on WhatsApp.", "Il CAP appartiene a un'altra località. Verifichiamo l'indirizzo su WhatsApp."),
    street: pick(locale, "Улица и номер дома", "Street address", "Via e numero civico"),
    date: pick(locale, "Желаемая дата", "Preferred date", "Data preferita"),
    time: pick(locale, "Желаемое время", "Preferred time", "Orario preferito"),
    choose: pick(locale, "Выберите", "Choose", "Scegli"),
    more: pick(locale, "Отель, вилла, индекс, комментарий", "Hotel, villa, postal code, notes", "Hotel, villa, CAP, note"),
    apartment: pick(locale, "Квартира, вилла или отель", "Apartment, villa or hotel", "Appartamento, villa o hotel"),
    postalCode: pick(locale, "Индекс", "Postal code", "CAP"),
    instructions: pick(locale, "Комментарий к доставке", "Delivery notes", "Note per la consegna"),
    concierge: pick(locale, "Контакт консьержа или виллы", "Concierge or villa contact", "Contatto concierge o villa"),
    card: pick(locale, "Текст для открытки", "Card message", "Messaggio per il biglietto"),
    anonymousSender: pick(locale, "Не называть отправителя", "Don't name the sender", "Non dire chi invia"),
    order: pick(locale, "Ваш заказ", "Your order", "Il tuo ordine"),
    catalogue: pick(locale, "Сумма по каталогу", "Catalogue total", "Totale da catalogo"),
    delivery: pick(locale, "Доставка", "Delivery", "Consegna"),
    deliveryLater: pick(locale, "уточним в WhatsApp", "confirmed in WhatsApp", "confermata su WhatsApp"),
    totalNote: pick(
      locale,
      "Состав может отличаться от фото в зависимости от сезона. Итоговую стоимость с доставкой подтвердим в WhatsApp.",
      "The composition may differ from the photos depending on the season. We confirm the final price with delivery on WhatsApp.",
      "La composizione può differire dalle foto in base alla stagione. Confermiamo il prezzo finale con la consegna su WhatsApp."
    ),
    send: pick(locale, "Отправить заявку в WhatsApp", "Send request on WhatsApp", "Invia la richiesta su WhatsApp"),
    fix: pick(locale, "Заполните отмеченные поля.", "Please complete the highlighted fields.", "Completa i campi evidenziati.")
  };
  const left = (count: number) => pick(locale, `Осталось символов: ${count}`, `${count} characters left`, `${count} caratteri rimasti`);
  const link = "underline underline-offset-2";
  const consentLabel =
    locale === "ru" ? (
      <>Я принимаю <Link href={`/${locale}/terms`} target="_blank" className={link}>условия</Link> и <Link href={`/${locale}/privacy`} target="_blank" className={link}>политику конфиденциальности</Link> и понимаю, что состав букета может отличаться от фото.</>
    ) : locale === "it" ? (
      <>Accetto i <Link href={`/${locale}/terms`} target="_blank" className={link}>termini</Link> e l&apos;<Link href={`/${locale}/privacy`} target="_blank" className={link}>informativa privacy</Link>, e so che la composizione può differire dalle foto.</>
    ) : (
      <>I accept the <Link href={`/${locale}/terms`} target="_blank" className={link}>terms</Link> and the <Link href={`/${locale}/privacy`} target="_blank" className={link}>privacy notice</Link>, and understand the composition may differ from the photos.</>
    );

  if (!items.length) {
    return (
      <div className="border-t border-[var(--border)] pt-8">
        <BagNotice locale={locale} />
        <p className="text-lg text-graphite">{copy.empty}</p>
        <Link href={`/${locale}/shop`} className="button-primary mt-6 w-full sm:w-auto">{copy.collections}</Link>
      </div>
    );
  }

  const field = (name: FieldName) => ({ id: name, registration: register(name), error: errorFor(name) });
  return (
    <form
      onSubmit={handleSubmit}
      onChange={(event) => {
        // A field's error disappears as soon as the customer edits it.
        const name = (event.target as unknown as HTMLInputElement).name as FieldName;
        if (invalid.includes(name)) setInvalid(invalid.filter((item) => item !== name));
      }}
      noValidate
      className="grid gap-10 lg:grid-cols-[1fr_360px]"
    >
      <div className="grid content-start gap-8">
        <div>
          <BagNotice locale={locale} />
          <p className="max-w-2xl text-sm leading-6 text-graphite">{copy.how}</p>
        </div>
        <fieldset className="checkout-block">
          <legend className="float-left w-full"><h2 className="checkout-heading">{copy.whereWhen}</h2></legend>
          <div className="clear-both grid gap-4 pt-5 md:grid-cols-2">
            <SelectField label={copy.town} hint={town === OTHER_TOWN ? copy.otherTownHint : isAddressContradictory({ town, postalCode }) ? copy.townMismatch : undefined} {...field("town")}>
              <option value="">{copy.choose}</option>
              {deliveryTowns.map((item) => <option key={item.id} value={item.id}>{text(item.label, locale)}</option>)}
              <option value={OTHER_TOWN}>{copy.anotherTown}</option>
            </SelectField>
            {town === OTHER_TOWN ? <Field label={copy.otherTown} maxLength={limits.name} autoComplete="address-level2" {...field("otherTown")} /> : null}
            <Field label={copy.street} maxLength={limits.address} autoComplete="street-address" className={town === OTHER_TOWN ? "md:col-span-2" : ""} {...field("street")} />
            <Field
              label={copy.date}
              type="date"
              min={minDate}
              max={latestDeliveryDate()}
              hint={minDate ? tCheckout("earliestDate", { date: formatDeliveryDate(minDate, locale) }) : undefined}
              {...field("deliveryDate")}
            />
            <SelectField label={copy.time} {...field("deliveryTimeSlot")}>
              <option value="">{copy.choose}</option>
              {timeSlots.map((slot) => <option key={slot.id} value={slot.id} disabled={!slotAllowed(slot.id)}>{text(slot.label, locale)}</option>)}
            </SelectField>
            <div className="md:col-span-2">
              <FoldedFields summary={copy.more}>
                <Field label={optional(copy.apartment)} maxLength={limits.address} {...field("apartment")} />
                <Field label={optional(copy.postalCode)} maxLength={limits.postalCode} autoComplete="postal-code" inputMode="numeric" {...field("postalCode")} />
                <Field label={optional(copy.instructions)} maxLength={limits.notes} {...field("deliveryInstructions")} />
                <Field label={optional(copy.concierge)} maxLength={limits.address} {...field("conciergeContact")} />
              </FoldedFields>
            </div>
          </div>
        </fieldset>
        <fieldset className="checkout-block">
          <legend className="float-left w-full"><h2 className="checkout-heading">{copy.forWhom}</h2></legend>
          <div className="clear-both grid gap-4 pt-3 md:grid-cols-2">
            <CheckboxField label={copy.selfRecipient} className="md:col-span-2" {...field("selfRecipient")} />
            {selfRecipient ? null : (
              <>
                <Field label={copy.recipientName} maxLength={limits.name} {...field("recipientName")} />
                <Field label={copy.recipientPhone} type="tel" maxLength={limits.phone} {...field("recipientPhone")} />
              </>
            )}
            <TextAreaField label={optional(copy.card)} maxLength={limits.card} leftLabel={left} className="md:col-span-2" {...field("cardMessage")} />
            {selfRecipient ? null : <CheckboxField label={copy.anonymousSender} className="md:col-span-2" {...field("anonymousSender")} />}
          </div>
        </fieldset>
        <fieldset className="checkout-block">
          <legend className="float-left w-full"><h2 className="checkout-heading">{copy.contacts}</h2></legend>
          <div className="clear-both grid gap-4 pt-5 md:grid-cols-2">
            <Field label={copy.name} maxLength={limits.name} autoComplete="name" {...field("customerName")} />
            <Field label={copy.phone} type="tel" maxLength={limits.phone} autoComplete="tel" {...field("customerPhone")} />
            <Field label={optional("Email")} type="email" maxLength={limits.email} autoComplete="email" className="md:col-span-2" {...field("customerEmail")} />
            <CheckboxField label={consentLabel} className="md:col-span-2" {...field("terms")} />
          </div>
        </fieldset>
      </div>
      <aside className="h-fit rounded-[0.6rem] bg-porcelain p-5 md:p-7 lg:sticky lg:top-28">
        <h2 className="checkout-heading">{copy.order}</h2>
        <div className="mt-5 grid gap-3 text-sm">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <span>{item.title} × {item.quantity}</span>
              <span>{formatCurrency(item.price * item.quantity, locale)}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-[var(--border)] pt-5">
          <div className="flex justify-between"><span>{copy.catalogue}</span><strong>{formatCurrency(subtotal, locale)}</strong></div>
          <div className="mt-2 flex justify-between gap-3"><span>{copy.delivery}</span><span className="text-right text-graphite">{copy.deliveryLater}</span></div>
          <p className="mt-4 text-xs leading-5 text-graphite">{copy.totalNote}</p>
        </div>
        <button className="button-primary mt-6 w-full">{copy.send}</button>
        {openErrors.length > 0 ? <p role="alert" className="mt-4 text-sm text-red-700">{copy.fix}</p> : null}
      </aside>
    </form>
  );
}
