"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart/cart-store";
import { LAST_REQUEST_KEY, LastRequest, forgetLastRequest, readLastRequest, saveLastRequest } from "@/lib/checkout/last-request";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { Locale } from "@/lib/localization/config";

const noSubscribe = () => () => {};

/**
 * Last step after "Send request on WhatsApp". The site cannot see whether Send was pressed there, so
 * it shows the message, offers WhatsApp again, and keeps the bag until the customer taps "I have sent
 * it". Only then does it say thank you and empty the bag, with an Undo. Opened directly (no request
 * in this tab), it says so plainly.
 */
export function OrderSuccess({ locale, paid }: { locale: Locale; paid: boolean }) {
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  // Read on the device only: the server has no sessionStorage.
  const request = useSyncExternalStore(noSubscribe, readStoredRequest, () => undefined);
  const removeItems = useCart((state) => state.removeItems);
  const restoreItems = useCart((state) => state.restoreItems);
  const [copied, setCopied] = useState(false);
  // null: nothing tapped on this visit yet, so the answer saved in this tab counts.
  const [answer, setAnswer] = useState<boolean | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // The full request while this page stays open, so Undo can bring the message back.
  const [held, setHeld] = useState<LastRequest | null>(null);
  const router = useRouter();
  const sent = answer ?? (request ? isConfirmed(request) : false);

  function confirmSent(next: boolean) {
    if (!request) return;
    if (next) {
      removeItems(request.items.map((item) => item.id));
      // Sent: names, phone numbers and the address have no reason to stay in this browser.
      setHeld(request);
      saveLastRequest({ ...request, message: "" });
    } else {
      restoreItems(request.items);
      if (!held) {
        // The page was reloaded since, so the message is gone: the bag is back, the form starts again.
        forgetLastRequest();
        router.push(`/${locale}/checkout`);
        return;
      }
      saveLastRequest(held);
    }
    saveConfirmed(next ? request : null);
    setAnswer(next);
    // The tapped button disappears: move on to the new heading, for screen readers and long messages.
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      titleRef.current?.focus({ preventScroll: true });
    });
  }

  if (paid) {
    return (
      <Shell label={pick("Заказ", "Order", "Ordine")} title={pick("Спасибо!", "Thank you!", "Grazie!")}>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite">
          {pick("Мы проверим заказ и подтвердим детали в WhatsApp.", "We will check your order and confirm the details on WhatsApp.", "Verificheremo l'ordine e confermeremo i dettagli su WhatsApp.")}
        </p>
        <Link href={`/${locale}/shop`} className="button-primary mt-8">{pick("Вернуться в каталог", "Return to collections", "Torna alle collezioni")}</Link>
      </Shell>
    );
  }

  if (request === undefined) return <Shell label={pick("Заявка", "Request", "Richiesta")} title="" />;

  if (!request) {
    return (
      <Shell label={pick("Заявка", "Request", "Richiesta")} title={pick("Здесь пока нет заявки", "No request to show", "Nessuna richiesta da mostrare")}>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite">
          {pick(
            "Эта страница показывает заявку сразу после оформления из корзины. Выберите композицию или напишите нам.",
            "This page shows your request right after you prepare it from the bag. Choose an arrangement or message us.",
            "Questa pagina mostra la richiesta subito dopo averla preparata dal carrello. Scegli una composizione o scrivici."
          )}
        </p>
        <div className="mt-8 grid gap-2.5 sm:flex">
          <Link href={`/${locale}/shop`} className="button-primary">{pick("Смотреть коллекции", "View collections", "Scopri le collezioni")}</Link>
          <Link href={`/${locale}/contact`} className="button-secondary">{pick("Связаться", "Contact us", "Contattaci")}</Link>
        </div>
      </Shell>
    );
  }

  if (sent) {
    return (
      <Shell titleRef={titleRef} label={pick("Заявка", "Request", "Richiesta")} title={pick("Спасибо! Мы ответим в WhatsApp", "Thank you! We will reply on WhatsApp", "Grazie! Ti risponderemo su WhatsApp")}>
        <p className="mt-5 max-w-2xl text-base leading-7 text-graphite md:text-lg md:leading-8">
          {pick(
            "Мы проверим наличие цветов и подтвердим цену, доставку и время. Пока ничего не оплачено.",
            "We check flower availability and confirm the price, delivery and time. Nothing has been paid yet.",
            "Verifichiamo la disponibilità dei fiori e confermiamo prezzo, consegna e orario. Non è stato ancora pagato nulla."
          )}
        </p>
        <Link href={`/${locale}/shop`} className="button-primary mt-6">{pick("Вернуться в каталог", "Return to collections", "Torna alle collezioni")}</Link>
        <div className="mt-6 flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-1 text-sm text-graphite">
          <span>{pick("Корзина очищена.", "Your bag has been emptied.", "Il carrello è stato svuotato.")}</span>
          <button type="button" className="min-h-11 font-medium text-ink underline underline-offset-4" onClick={() => confirmSent(false)}>
            {pick("Ещё не отправлено? Вернуть корзину", "Not sent yet? Restore the bag", "Non ancora inviata? Ripristina il carrello")}
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell titleRef={titleRef} label={pick("Заявка", "Request", "Richiesta")} title={pick("Последний шаг: нажмите «Отправить» в WhatsApp", "One last step: press Send in WhatsApp", "Ultimo passo: premi Invia su WhatsApp")}>
      <p className="mt-5 max-w-2xl text-base leading-7 text-graphite md:text-lg md:leading-8">
        {pick(
          "Текст заявки уже готов в WhatsApp. Мы получим её только после того, как вы нажмёте там «Отправить». Корзина пока сохранена.",
          "Your message is ready in WhatsApp. We receive it only once you press Send there. Your bag is kept until then.",
          "Il messaggio è pronto su WhatsApp. Lo riceviamo solo quando premi Invia. Fino ad allora il carrello resta salvato."
        )}
      </p>

      <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap">
        <a href={whatsappUrl(request.message)} target="_blank" rel="noopener noreferrer" className="button-primary">
          {pick("Открыть WhatsApp ещё раз", "Open WhatsApp again", "Apri di nuovo WhatsApp")}
        </a>
        <button type="button" className="button-secondary" onClick={() => confirmSent(true)}>
          {pick("Я отправил(а) заявку", "I have sent it", "L'ho inviata")}
        </button>
      </div>

      <h2 className="checkout-heading mt-10">{pick("Ваше сообщение", "Your message", "Il tuo messaggio")}</h2>
      <pre className="surface-panel mt-3 max-w-2xl whitespace-pre-wrap rounded-xl p-4 font-sans text-sm leading-6 text-graphite [overflow-wrap:anywhere]">{request.message}</pre>
      <button
        type="button"
        className="mt-2 min-h-11 text-sm font-medium text-ink underline underline-offset-4"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(request.message);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? pick("Скопировано", "Copied", "Copiato") : pick("Скопировать текст", "Copy the text", "Copia il testo")}
      </button>
      <p role="status" className="sr-only">{copied ? pick("Текст скопирован", "Text copied", "Testo copiato") : ""}</p>
    </Shell>
  );
}

function Shell({ label, title, titleRef, children }: { label: string; title: string; titleRef?: React.Ref<HTMLHeadingElement>; children?: React.ReactNode }) {
  return (
    <section className="container-shell py-12 md:py-20">
      <p className="label text-toile">{label}</p>
      {title ? <h1 ref={titleRef} tabIndex={-1} className="page-title mt-4 max-w-[22ch] outline-none">{title}</h1> : null}
      {children}
    </section>
  );
}

// useSyncExternalStore needs the same object back on every read, so the parsed request is cached by its text.
let cachedRaw: string | null = null;
let cachedRequest: LastRequest | null = null;
function readStoredRequest() {
  const raw = typeof sessionStorage === "undefined" ? null : safeRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedRequest = raw ? readLastRequest() : null;
  }
  return cachedRequest;
}
function safeRaw() {
  try {
    return sessionStorage.getItem(LAST_REQUEST_KEY);
  } catch {
    return null;
  }
}

// "I have sent it" is remembered for this request in this tab, so a reload shows the same page.
const CONFIRMED_KEY = "flowers-boutique-request-confirmed";
function isConfirmed(request: LastRequest) {
  try {
    return sessionStorage.getItem(CONFIRMED_KEY) === String(request.sentAt);
  } catch {
    return false;
  }
}
function saveConfirmed(request: LastRequest | null) {
  try {
    if (request) sessionStorage.setItem(CONFIRMED_KEY, String(request.sentAt));
    else sessionStorage.removeItem(CONFIRMED_KEY);
  } catch {
    // Without storage a reload shows the last step again; the bag itself is already right.
  }
}
