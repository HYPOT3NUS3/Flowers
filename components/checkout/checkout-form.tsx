"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { UseFormRegisterReturn, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { checkoutSchema } from "@/lib/validation/schemas";
import { Locale } from "@/lib/localization/config";
import { formatCurrency } from "@/lib/localization/strings";
import { useCart, useCartTotals } from "@/components/cart/cart-store";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { formatDeliveryDate } from "@/lib/delivery/earliest-date";
import { useEarliestDeliveryDate } from "@/lib/delivery/use-earliest-delivery-date";
import { orderLeadHours } from "@/lib/delivery/lead-time";

type CheckoutInput = z.input<typeof checkoutSchema>;
type CheckoutOutput = z.output<typeof checkoutSchema>;

const DATE_TOO_EARLY = "date_too_early";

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

/**
 * An order REQUEST sent through WhatsApp. Flowers, final price, delivery fee, date and time are
 * agreed with the studio in the chat, so nothing here is charged or calculated automatically.
 * `leadTimes`: preparation hours per product slug. `titles`: product names in this page's language.
 */
const noSubscribe = () => () => {};

/** The bag lives in this browser only, so the form waits for it instead of rendering an empty bag on the server. */
export function CheckoutForm(props: { locale: Locale; leadTimes: Record<string, number>; titles: Record<string, string> }) {
  const ready = useSyncExternalStore(noSubscribe, () => true, () => false);
  return ready ? <CheckoutFormInner {...props} /> : <div className="min-h-[60vh]" aria-hidden="true" />;
}

function CheckoutFormInner({ locale, leadTimes, titles }: { locale: Locale; leadTimes: Record<string, number>; titles: Record<string, string> }) {
  const tCheckout = useTranslations("checkout");
  const items = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);
  const { subtotal } = useCartTotals();
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [sentText, setSentText] = useState("");
  const [copied, setCopied] = useState(false);
  const [manualErrors, setManualErrors] = useState<Partial<Record<keyof CheckoutInput, string>>>({});
  const { register, getValues, control } = useForm<CheckoutInput, unknown, CheckoutOutput>({
    defaultValues: {
      selfRecipient: false,
      anonymousDelivery: false,
      blankCard: false,
      anonymousSender: false,
      // A date and time chosen on the product page carry over.
      deliveryDate: items.find((item) => item.deliveryDate)?.deliveryDate ?? "",
      deliveryTimeSlot: items.find((item) => item.deliveryTimeSlot)?.deliveryTimeSlot ?? ""
    }
  });
  const selfRecipient = useWatch({ control, name: "selfRecipient" });
  const [town, postalCode] = useWatch({ control, name: ["town", "postalCode"] });
  // Same rule as the product page and the server: products and, once the address is known, its zone.
  const leadHours = orderLeadHours(items.map((item) => leadTimes[item.slug] ?? 0), { town, postalCode });
  const minDate = useEarliestDeliveryDate(leadHours);
  const titleOf = (item: { slug: string; title: string }) => titles[item.slug] ?? item.title;

  const validationCopy: Partial<Record<keyof CheckoutInput, string>> = {
    customerName: pick(locale, "Введите ваше имя.", "Enter your name.", "Inserisci il tuo nome."),
    customerEmail: pick(locale, "Проверьте email.", "Check the email address.", "Controlla l'indirizzo email."),
    customerPhone: pick(locale, "Введите ваш телефон.", "Enter your telephone.", "Inserisci il tuo telefono."),
    recipientName: pick(locale, "Введите имя получателя.", "Enter the recipient's name.", "Inserisci il nome del destinatario."),
    recipientPhone: pick(locale, "Введите телефон получателя.", "Enter the recipient's telephone.", "Inserisci il telefono del destinatario."),
    street: pick(locale, "Введите улицу и номер дома.", "Enter the street address.", "Inserisci via e numero civico."),
    town: pick(locale, "Введите город.", "Enter the town.", "Inserisci la località."),
    deliveryDate: pick(locale, "Выберите желаемую дату.", "Choose a preferred date.", "Scegli una data preferita."),
    deliveryTimeSlot: pick(locale, "Выберите желаемое время.", "Choose a preferred time.", "Scegli un orario preferito."),
    terms: pick(locale, "Подтвердите согласие с условиями.", "Please accept the terms.", "Accetta i termini per continuare."),
    seasonalDisclaimer: pick(locale, "Подтвердите, что состав может отличаться.", "Please confirm you understand the composition may vary.", "Conferma di aver compreso che la composizione può variare.")
  };
  const errorFor = (name: keyof CheckoutInput) => {
    if (name === "deliveryDate" && manualErrors.deliveryDate === DATE_TOO_EARLY && minDate) {
      return tCheckout("dateTooEarly", { date: formatDeliveryDate(minDate, locale) });
    }
    return manualErrors[name] ? validationCopy[name] || manualErrors[name] : undefined;
  };

  function buildMessage(values: CheckoutOutput) {
    const orderLines = items.map((item) => `- ${titleOf(item)} × ${item.quantity} (${formatCurrency(item.price * item.quantity, locale)})`);
    const recipientLines = values.selfRecipient
      ? [pick(locale, "Получатель: я сам(а)", "Recipient: myself", "Destinatario: io")]
      : [
          `${pick(locale, "Получатель", "Recipient", "Destinatario")}: ${values.recipientName}`,
          `${pick(locale, "Телефон получателя", "Recipient phone", "Telefono destinatario")}: ${values.recipientPhone}`
        ];
    const address = [values.street, values.apartment, values.town, values.postalCode].filter(Boolean).join(", ");
    return [
      pick(locale, "Здравствуйте! Хочу заказать в Flowers Boutique:", "Hello! I would like to order from Flowers Boutique:", "Buongiorno! Vorrei ordinare da Flowers Boutique:"),
      "",
      ...orderLines,
      `${pick(locale, "Сумма по каталогу", "Catalogue total", "Totale da catalogo")}: ${formatCurrency(subtotal, locale)}`,
      pick(locale, "Прошу подтвердить наличие цветов, итоговую стоимость и доставку.", "Please confirm flower availability, the final price and delivery.", "Vi chiedo di confermare disponibilità dei fiori, prezzo finale e consegna."),
      "",
      `${pick(locale, "Имя", "Name", "Nome")}: ${values.customerName}`,
      `${pick(locale, "Телефон", "Phone", "Telefono")}: ${values.customerPhone}`,
      values.customerEmail ? `Email: ${values.customerEmail}` : null,
      ...recipientLines,
      `${pick(locale, "Адрес", "Address", "Indirizzo")}: ${address}`,
      `${pick(locale, "Желаемые дата и время", "Preferred date and time", "Data e orario preferiti")}: ${formatDeliveryDate(values.deliveryDate, locale)}, ${values.deliveryTimeSlot}`,
      values.deliveryInstructions ? `${pick(locale, "Комментарий", "Notes", "Note")}: ${values.deliveryInstructions}` : null,
      values.conciergeContact ? `${pick(locale, "Контакт на месте", "On-site contact", "Contatto in loco")}: ${values.conciergeContact}` : null,
      values.blankCard
        ? pick(locale, "Открытка: без текста", "Card: leave blank", "Biglietto: senza testo")
        : values.cardMessage
          ? `${pick(locale, "Текст открытки", "Card message", "Messaggio biglietto")}: ${values.cardMessage}`
          : null,
      values.anonymousDelivery && !values.selfRecipient ? pick(locale, "Доставка анонимно.", "Anonymous delivery.", "Consegna anonima.") : null,
      values.anonymousSender ? pick(locale, "Анонимный отправитель.", "Anonymous sender.", "Mittente anonimo.") : null
    ].filter((line): line is string => line !== null).join("\n").trim();
  }

  function handleManualSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = checkoutSchema.safeParse(getValues());
    if (!parsed.success) {
      const flattened = parsed.error.flatten().fieldErrors;
      setManualErrors(
        Object.fromEntries(Object.entries(flattened).map(([key, value]) => [key, value?.[0]])) as Partial<Record<keyof CheckoutInput, string>>
      );
      focusFirstInvalid();
      return;
    }
    if (minDate && parsed.data.deliveryDate < minDate) {
      setManualErrors({ deliveryDate: DATE_TOO_EARLY });
      focusFirstInvalid();
      return;
    }
    setManualErrors({});
    const message = buildMessage(parsed.data);
    const url = whatsappUrl(message);
    // The bag stays filled: if WhatsApp does not open or the message is not sent, nothing is lost.
    setSentText(message);
    setSentUrl(url);
    window.location.assign(url);
  }

  const copy = {
    empty: pick(locale, "Добавьте композиции, чтобы отправить заказ.", "Add arrangements to send an order.", "Aggiungi composizioni per inviare l'ordine."),
    collections: pick(locale, "Смотреть коллекции", "View collections", "Scopri le collezioni"),
    how: pick(
      locale,
      "Это заявка, а не оплата. После отправки откроется WhatsApp с готовым текстом. Мы проверим наличие цветов, подтвердим итоговую стоимость, доставку и время, и только потом договоримся об оплате.",
      "This is a request, not a payment. WhatsApp opens with your order ready to send. We check flower availability, confirm the final price, delivery and time, and only then arrange payment.",
      "Questa è una richiesta, non un pagamento. Si aprirà WhatsApp con l'ordine pronto da inviare. Verifichiamo la disponibilità dei fiori, confermiamo prezzo finale, consegna e orario, e solo dopo concordiamo il pagamento."
    ),
    customer: pick(locale, "Ваши данные", "Your details", "I tuoi dati"),
    recipient: pick(locale, "Получатель", "Recipient", "Destinatario"),
    delivery: pick(locale, "Доставка", "Delivery", "Consegna"),
    gift: pick(locale, "Открытка", "Card", "Biglietto"),
    name: pick(locale, "Имя", "Name", "Nome"),
    email: pick(locale, "Email (необязательно)", "Email (optional)", "Email (facoltativa)"),
    phone: pick(locale, "Телефон / WhatsApp", "Phone / WhatsApp", "Telefono / WhatsApp"),
    selfRecipient: pick(locale, "Получатель — я", "I am the recipient", "Il destinatario sono io"),
    recipientName: pick(locale, "Имя получателя", "Recipient's name", "Nome del destinatario"),
    recipientPhone: pick(locale, "Телефон получателя", "Recipient's phone", "Telefono del destinatario"),
    anonymousDelivery: pick(locale, "Не называть отправителя при доставке", "Don't name the sender at delivery", "Non dire chi invia alla consegna"),
    street: pick(locale, "Улица и номер дома", "Street address", "Via e numero civico"),
    apartment: pick(locale, "Квартира, вилла или отель (необязательно)", "Apartment, villa or hotel (optional)", "Appartamento, villa o hotel (facoltativo)"),
    town: pick(locale, "Город", "Town", "Località"),
    postalCode: pick(locale, "Индекс (необязательно)", "Postal code (optional)", "CAP (facoltativo)"),
    date: pick(locale, "Желаемая дата", "Preferred date", "Data preferita"),
    time: pick(locale, "Желаемое время", "Preferred time", "Orario preferito"),
    choose: pick(locale, "Выберите", "Choose", "Scegli"),
    anyTime: pick(locale, "Любое время", "Any time", "Qualsiasi orario"),
    instructions: pick(locale, "Комментарий к доставке (необязательно)", "Delivery notes (optional)", "Note per la consegna (facoltative)"),
    concierge: pick(locale, "Контакт консьержа или виллы (необязательно)", "Hotel concierge or villa contact (optional)", "Contatto concierge o villa (facoltativo)"),
    card: pick(locale, "Текст для открытки", "Card message", "Messaggio per il biglietto"),
    blankCard: pick(locale, "Открытка без текста", "Leave the card blank", "Biglietto senza testo"),
    anonymousSender: pick(locale, "Анонимный отправитель", "Anonymous sender", "Mittente anonimo"),
    seasonal: pick(
      locale,
      "Я понимаю, что состав букета может отличаться от фото в зависимости от сезона и наличия цветов.",
      "I understand the composition may differ from the photos depending on the season and flower availability.",
      "Sono consapevole che la composizione può differire dalle foto in base alla stagione e alla disponibilità dei fiori."
    ),
    order: pick(locale, "Ваш заказ", "Your order", "Il tuo ordine"),
    catalogue: pick(locale, "Сумма по каталогу", "Catalogue total", "Totale da catalogo"),
    deliveryLater: pick(locale, "уточним в WhatsApp", "confirmed in WhatsApp", "confermata su WhatsApp"),
    totalNote: pick(
      locale,
      "Итоговую стоимость с доставкой подтвердим после проверки наличия цветов.",
      "We confirm the final price with delivery once flower availability is checked.",
      "Confermiamo il prezzo finale con la consegna dopo aver verificato la disponibilità dei fiori."
    ),
    send: pick(locale, "Отправить заявку в WhatsApp", "Send request on WhatsApp", "Invia la richiesta su WhatsApp"),
    sentTitle: pick(locale, "Мы открыли WhatsApp с вашей заявкой", "We opened WhatsApp with your request", "Abbiamo aperto WhatsApp con la tua richiesta"),
    sentBody: pick(
      locale,
      "Нажмите «Отправить» в WhatsApp. Если он не открылся, откройте его снова или скопируйте текст и пришлите нам любым удобным способом.",
      "Press Send in WhatsApp. If it did not open, open it again or copy the text and send it to us any way you like.",
      "Premi Invia su WhatsApp. Se non si è aperto, aprilo di nuovo oppure copia il testo e invialo come preferisci."
    ),
    reopen: pick(locale, "Открыть WhatsApp снова", "Open WhatsApp again", "Apri di nuovo WhatsApp"),
    copy: pick(locale, "Скопировать текст", "Copy the text", "Copia il testo"),
    copied: pick(locale, "Скопировано", "Copied", "Copiato"),
    clear: pick(locale, "Я отправил(а) заявку — очистить корзину", "I've sent it — empty the bag", "L'ho inviata — svuota il carrello"),
    fix: pick(locale, "Заполните отмеченные поля выше.", "Please complete the highlighted fields above.", "Completa i campi evidenziati qui sopra.")
  };
  const field = "w-full field-shell px-3 py-3 text-base md:text-sm";
  const sectionTitle = "checkout-heading";
  const consentLabel =
    locale === "ru" ? (
      <>Я принимаю <Link href={`/${locale}/terms`} className="underline underline-offset-2">условия</Link> и <Link href={`/${locale}/privacy`} className="underline underline-offset-2">политику конфиденциальности</Link>.</>
    ) : locale === "it" ? (
      <>Accetto i <Link href={`/${locale}/terms`} className="underline underline-offset-2">termini</Link> e l&apos;<Link href={`/${locale}/privacy`} className="underline underline-offset-2">informativa privacy</Link>.</>
    ) : (
      <>I accept the <Link href={`/${locale}/terms`} className="underline underline-offset-2">terms</Link> and the <Link href={`/${locale}/privacy`} className="underline underline-offset-2">privacy notice</Link>.</>
    );

  if (!items.length) {
    return (
      <div className="border-t border-[var(--border)] pt-8">
        <p className="text-lg text-graphite">{copy.empty}</p>
        <Link href={`/${locale}/shop`} className="button-primary mt-6 w-full sm:w-auto">{copy.collections}</Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleManualSubmit}
      onChange={(event) => {
        // A field's error disappears as soon as the customer edits it.
        const target = event.target as unknown as HTMLInputElement;
        const name = target.name as keyof CheckoutInput;
        if (name && manualErrors[name]) setManualErrors(({ [name]: _cleared, ...rest }) => rest as typeof manualErrors);
      }}
      noValidate
      className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-8">
        <p className="max-w-2xl text-sm leading-6 text-graphite">{copy.how}</p>
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.customer}</h2>
          <Input label={copy.name} autoComplete="name" error={errorFor("customerName")} className={field} props={register("customerName")} />
          <Input label={copy.phone} type="tel" autoComplete="tel" error={errorFor("customerPhone")} className={field} props={register("customerPhone")} />
          <Input label={copy.email} type="email" autoComplete="email" error={errorFor("customerEmail")} className={field} props={register("customerEmail")} />
        </section>
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.recipient}</h2>
          <Checkbox label={copy.selfRecipient} props={register("selfRecipient")} />
          {selfRecipient ? null : (
            <>
              <Input label={copy.recipientName} error={errorFor("recipientName")} className={field} props={register("recipientName")} />
              <Input label={copy.recipientPhone} type="tel" error={errorFor("recipientPhone")} className={field} props={register("recipientPhone")} />
              <Checkbox label={copy.anonymousDelivery} props={register("anonymousDelivery")} />
            </>
          )}
        </section>
        <section className="checkout-block grid gap-4 md:grid-cols-2">
          <h2 className={`${sectionTitle} md:col-span-2`}>{copy.delivery}</h2>
          <Input label={copy.street} autoComplete="street-address" error={errorFor("street")} className={field} props={register("street")} />
          <Input label={copy.apartment} error={errorFor("apartment")} className={field} props={register("apartment")} />
          <Input label={copy.town} autoComplete="address-level2" error={errorFor("town")} className={field} props={register("town")} />
          <Input label={copy.postalCode} autoComplete="postal-code" inputMode="numeric" error={errorFor("postalCode")} className={field} props={register("postalCode")} />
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
            <select className={field} aria-invalid={errorFor("deliveryTimeSlot") ? true : undefined} aria-describedby={errorFor("deliveryTimeSlot") ? "deliveryTimeSlot-note" : undefined} {...register("deliveryTimeSlot")}>
              <option value="">{copy.choose}</option>
              <option>10:00-12:00</option>
              <option>12:00-15:00</option>
              <option>15:00-18:00</option>
              <option>{copy.anyTime}</option>
            </select>
            {errorFor("deliveryTimeSlot") ? <span id="deliveryTimeSlot-note" className="text-xs text-red-700">{errorFor("deliveryTimeSlot")}</span> : null}
          </label>
          <Input label={copy.instructions} error={errorFor("deliveryInstructions")} className={field} props={register("deliveryInstructions")} />
          <Input label={copy.concierge} error={errorFor("conciergeContact")} className={field} props={register("conciergeContact")} />
        </section>
        <section className="checkout-block grid gap-4">
          <h2 className={sectionTitle}>{copy.gift}</h2>
          <label className="grid gap-2 text-sm">
            {copy.card}
            <textarea className={`${field} min-h-28`} {...register("cardMessage")} />
          </label>
          <Checkbox label={copy.blankCard} props={register("blankCard")} />
          <Checkbox label={copy.anonymousSender} props={register("anonymousSender")} />
          <div className="mt-2 grid gap-3 border-t border-[var(--border)] pt-5">
            <Checkbox label={copy.seasonal} props={register("seasonalDisclaimer")} error={errorFor("seasonalDisclaimer")} />
            <Checkbox label={consentLabel} props={register("terms")} error={errorFor("terms")} />
          </div>
        </section>
      </div>
      <aside className="h-fit rounded-[0.6rem] bg-porcelain p-5 md:sticky md:top-28 md:p-7">
        <h2 className="checkout-heading">{copy.order}</h2>
        <div className="mt-5 grid gap-3 text-sm">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between gap-3">
              <span>{titleOf(item)} × {item.quantity}</span>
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
        {Object.keys(manualErrors).length > 0 ? (
          <p role="alert" className="mt-4 text-sm text-red-700">{copy.fix}</p>
        ) : null}
        {sentUrl ? (
          <div role="status" className="mt-6 grid gap-3 border-t border-[var(--border)] pt-5 text-sm">
            <p className="font-medium">{copy.sentTitle}</p>
            <p className="leading-6 text-graphite">{copy.sentBody}</p>
            <a href={sentUrl} className="button-secondary w-full">{copy.reopen}</a>
            <button
              type="button"
              className="button-secondary w-full"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(sentText);
                  setCopied(true);
                } catch {
                  setCopied(false);
                }
              }}
            >
              {copied ? copy.copied : copy.copy}
            </button>
            <button type="button" className="min-h-11 text-xs uppercase tracking-[0.08em] underline-offset-2 hover:underline" onClick={clearCart}>{copy.clear}</button>
          </div>
        ) : null}
      </aside>
    </form>
  );
}

function Input({
  label,
  props,
  error,
  hint,
  min,
  className,
  type = "text",
  autoComplete,
  inputMode
}: {
  label: string;
  props: UseFormRegisterReturn;
  error?: string;
  hint?: string;
  min?: string;
  className: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const noteId = `${props.name}-note`;
  const note = error || hint;
  return (
    <label className="grid gap-2 text-sm">
      {label}
      <input type={type} min={min} autoComplete={autoComplete} inputMode={inputMode} className={className} aria-invalid={error ? true : undefined} aria-describedby={note ? noteId : undefined} {...props} />
      {hint && !error ? <span id={noteId} className="text-xs text-graphite">{hint}</span> : null}
      {error ? <span id={noteId} className="text-xs text-red-700">{error}</span> : null}
    </label>
  );
}

function Checkbox({ label, props, error }: { label: React.ReactNode; props: UseFormRegisterReturn; error?: string }) {
  return (
    <label className="flex min-h-11 items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" aria-invalid={error ? true : undefined} {...props} />
      <span>{label}{error ? <span className="block text-xs text-red-700">{error}</span> : null}</span>
    </label>
  );
}
