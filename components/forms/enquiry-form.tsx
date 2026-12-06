"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle } from "lucide-react";
import { enquirySchema, limits } from "@/lib/validation/schemas";
import { useStudioToday } from "@/lib/delivery/use-earliest-delivery-date";
import { Field, SelectField, TextAreaField } from "@/components/forms/fields";
import { Locale } from "@/lib/localization/config";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { formatDeliveryDate, latestDeliveryDate } from "@/lib/delivery/earliest-date";
import { z } from "zod";

type EnquiryValues = z.infer<typeof enquirySchema>;

const pick = (locale: Locale, ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

/**
 * Enquiry sent through WhatsApp. `subject` names what the visitor came from
 * (a bouquet, a service, a workshop) so the studio knows what the message is about.
 * `variant`: "short" asks for a name, a number, a date and a message; "wedding" adds the place and
 * the number of guests; "full" (the Contact page) adds email, occasion, budget and language.
 */
export function EnquiryForm({ locale, subject, variant = "short" }: { locale: Locale; subject?: string; variant?: "short" | "wedding" | "full" }) {
  const errorId = useId();
  // Today on Lake Como, read on the device only (no server/client mismatch at midnight).
  const today = useStudioToday();
  // The WhatsApp link of the prepared message: set, the last step shows instead of the form.
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const lastStepRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!preparedUrl) return;
    // The form is replaced by the last step: bring its heading into view and to screen readers.
    lastStepRef.current?.scrollIntoView({ block: "center" });
    lastStepRef.current?.focus({ preventScroll: true });
  }, [preparedUrl]);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<EnquiryValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: variant === "full" ? { preferredLanguage: locale } : {}
  });

  const greeting = subject
    ? pick(locale, `Здравствуйте! Пишу по поводу: ${subject}.`, `Hello! I'm writing about: ${subject}.`, `Buongiorno! Vi scrivo per: ${subject}.`)
    : pick(locale, "Здравствуйте! Хочу обсудить заказ в Flowers Boutique.", "Hello! I would like to discuss an order with Flowers Boutique.", "Buongiorno! Vorrei parlare di un ordine con Flowers Boutique.");

  function onSubmit(values: EnquiryValues) {
    const message = [
      greeting,
      "",
      `${pick(locale, "Имя", "Name", "Nome")}: ${values.name}`,
      `${pick(locale, "Телефон", "Phone", "Telefono")}: ${values.phone}`,
      values.email ? `Email: ${values.email}` : null,
      values.occasion ? `${pick(locale, "Повод", "Occasion", "Occasione")}: ${values.occasion}` : null,
      values.date ? `${pick(locale, "Дата", "Date", "Data")}: ${formatDeliveryDate(values.date, locale)}` : null,
      values.venue ? `${pick(locale, "Место", "Venue", "Luogo")}: ${values.venue}` : null,
      values.guests ? `${pick(locale, "Гостей", "Guests", "Ospiti")}: ${values.guests}` : null,
      values.budget ? `${pick(locale, "Бюджет", "Budget", "Budget")}: ${values.budget}` : null,
      values.preferredLanguage ? `${pick(locale, "Язык связи", "Preferred language", "Lingua di contatto")}: ${values.preferredLanguage.toUpperCase()}` : null,
      "",
      values.message
    ].filter((line): line is string => line !== null).join("\n").trim();
    // Same as the checkout: WhatsApp opens in a new tab (or the app) and the site stays here.
    const url = whatsappUrl(message);
    window.open(url, "_blank", "noopener,noreferrer");
    setPreparedUrl(url);
  }

  const required = { name: true, phone: true, message: true } as Record<string, boolean>;
  const optional = pick(locale, "необязательно", "optional", "facoltativo");
  const labels = {
    name: pick(locale, "Имя", "Name", "Nome"),
    phone: pick(locale, "Телефон или WhatsApp", "Telephone or WhatsApp", "Telefono o WhatsApp"),
    email: "Email",
    occasion: pick(locale, "Повод", "Occasion", "Occasione"),
    date: pick(locale, "Желаемая дата", "Preferred date", "Data desiderata"),
    budget: pick(locale, "Примерный бюджет", "Approximate budget", "Budget indicativo"),
    venue: pick(locale, "Место (вилла, церковь, ресторан)", "Venue (villa, church, restaurant)", "Luogo (villa, chiesa, ristorante)"),
    guests: pick(locale, "Число гостей", "Number of guests", "Numero di ospiti"),
    message: pick(locale, "Что вы хотели бы?", "What would you like?", "Cosa desideri?")
  };
  const errorLabels: Partial<Record<keyof EnquiryValues, string>> = {
    name: pick(locale, "Введите имя.", "Please enter your name.", "Inserisci il nome."),
    email: pick(locale, "Проверьте email.", "Please check the email address.", "Controlla l'indirizzo email."),
    phone: pick(locale, "Введите телефон или WhatsApp.", "Please enter a telephone or WhatsApp number.", "Inserisci telefono o WhatsApp."),
    date: pick(locale, "Выберите дату начиная с сегодняшней.", "Please choose a date from today.", "Scegli una data a partire da oggi."),
    message: pick(locale, "Напишите пару слов.", "Please add a few words.", "Scrivi qualche parola.")
  };
  const errorFor = (field: keyof EnquiryValues) => (errors[field] ? errorLabels[field] : null);
  const labelFor = (field: keyof typeof labels) => (
    <>
      {labels[field]}
      {required[field] ? null : <span className="font-normal text-graphite"> ({optional})</span>}
    </>
  );

  type InputField = "name" | "phone" | "email" | "occasion" | "date" | "budget" | "venue" | "guests";
  const inputs: Record<InputField, { type: string; maxLength?: number; autoComplete?: string; inputMode?: "numeric" }> = {
    name: { type: "text", maxLength: limits.name, autoComplete: "name" },
    phone: { type: "tel", maxLength: limits.phone, autoComplete: "tel" },
    email: { type: "email", maxLength: limits.email, autoComplete: "email" },
    occasion: { type: "text", maxLength: limits.short },
    date: { type: "date" },
    budget: { type: "text", maxLength: limits.short },
    venue: { type: "text", maxLength: limits.address },
    guests: { type: "text", maxLength: limits.short, inputMode: "numeric" }
  };
  const shown: InputField[] =
    variant === "full"
      ? ["name", "phone", "email", "occasion", "date", "budget"]
      : variant === "wedding"
        ? ["name", "phone", "date", "guests", "venue"]
        : ["name", "phone", "date"];
  // An odd field out takes the whole row.
  const wide = (field: InputField) => (shown.length % 2 && field === shown[shown.length - 1] ? "md:col-span-2" : "");

  return (
    <div className="grid gap-5">
      {subject ? (
        <p className="rounded-xl border border-[var(--border)] bg-porcelain px-4 py-3 text-sm">
          <span className="label block text-toile">{pick(locale, "Ваш запрос", "Your request", "La tua richiesta")}</span>
          <span className="mt-1 block">{subject}</span>
        </p>
      ) : null}
      {preparedUrl ? (
        <div className="surface-panel rounded-xl p-5 md:p-7">
          <h3 ref={lastStepRef} tabIndex={-1} className="checkout-heading outline-none">
            {pick(locale, "Последний шаг: нажмите «Отправить» в WhatsApp", "One last step: press Send in WhatsApp", "Ultimo passo: premi Invia su WhatsApp")}
          </h3>
          <p className="mt-3 text-sm leading-6 text-graphite">
            {pick(
              locale,
              "Ваше сообщение уже готово в WhatsApp. Мы получим его только после того, как вы нажмёте там «Отправить».",
              "Your message is ready in WhatsApp. We receive it only once you press Send there.",
              "Il messaggio è pronto su WhatsApp. Lo riceviamo solo quando premi Invia."
            )}
          </p>
          <div className="mt-5 grid gap-2.5 sm:flex sm:flex-wrap">
            <a href={preparedUrl} target="_blank" rel="noopener noreferrer" className="button-primary">{pick(locale, "Открыть WhatsApp ещё раз", "Open WhatsApp again", "Apri di nuovo WhatsApp")}</a>
            <button
              type="button"
              className="button-secondary"
              onClick={() => {
                setPreparedUrl(null);
                requestAnimationFrame(() => formRef.current?.querySelector("input")?.focus());
              }}
            >
              {pick(locale, "Изменить сообщение", "Edit the message", "Modifica il messaggio")}
            </button>
          </div>
        </div>
      ) : null}
      <div className={preparedUrl ? "hidden" : "grid gap-2"}>
        <a href={whatsappUrl(greeting)} target="_blank" rel="noopener noreferrer" className="button-secondary inline-flex w-full items-center justify-center gap-2 md:w-auto md:justify-self-start">
          <MessageCircle size={17} aria-hidden="true" />
          {pick(locale, "Написать сразу в WhatsApp", "Message us on WhatsApp", "Scrivici subito su WhatsApp")}
        </a>
        <p className="text-xs text-graphite">{pick(locale, "или оставьте пару деталей — мы ответим в WhatsApp:", "or leave a few details and we will reply on WhatsApp:", "oppure lascia qualche dettaglio e ti rispondiamo su WhatsApp:")}</p>
      </div>
      {/* Hidden, not removed, after sending: "Edit the message" brings back everything typed. */}
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} noValidate className={`${preparedUrl ? "hidden" : "grid"} gap-x-4 gap-y-3 md:grid-cols-2`}>
        {shown.map((field) => (
          <Field
            key={field}
            id={`${errorId}-${field}`}
            label={labelFor(field)}
            error={errorFor(field)}
            registration={register(field)}
            className={wide(field)}
            {...inputs[field]}
            {...(field === "date" && today ? { min: today, max: latestDeliveryDate() } : {})}
          />
        ))}
        <TextAreaField
          id={`${errorId}-message`}
          label={labelFor("message")}
          error={errorFor("message")}
          registration={register("message")}
          maxLength={limits.message}
          leftLabel={(left) => pick(locale, `Осталось символов: ${left}`, `${left} characters left`, `${left} caratteri rimasti`)}
          className="md:col-span-2"
        />
        {variant === "full" ? (
          <SelectField id={`${errorId}-language`} label={pick(locale, "Язык связи", "Preferred contact language", "Lingua di contatto")} registration={register("preferredLanguage")}>
            <option value="ru">Русский</option>
            <option value="en">English</option>
            <option value="it">Italiano</option>
          </SelectField>
        ) : null}
        <div className="md:col-span-2">
          <button className="button-primary w-full md:w-auto">{pick(locale, "Отправить в WhatsApp", "Send on WhatsApp", "Invia su WhatsApp")}</button>
        </div>
      </form>
    </div>
  );
}
