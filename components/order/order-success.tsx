"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useCart } from "@/components/cart/cart-store";
import { LAST_REQUEST_KEY, LastRequest, readLastRequest } from "@/lib/checkout/last-request";
import { Locale } from "@/lib/localization/config";

const noSubscribe = () => () => {};

/**
 * Thank-you page after "Send request on WhatsApp". Shows what was sent, offers WhatsApp again
 * and the text to copy, and empties the bag once, with an Undo. Opened directly (no request in
 * this tab), it says so plainly instead of thanking anyone.
 */
export function OrderSuccess({ locale, paid }: { locale: Locale; paid: boolean }) {
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  // Read on the device only: the server has no sessionStorage.
  const request = useSyncExternalStore(noSubscribe, readStoredRequest, () => undefined);
  const clearCart = useCart((state) => state.clearCart);
  const restoreItems = useCart((state) => state.restoreItems);
  // The Undo line shows while the bag is empty; putting the items back hides it.
  const bagEmpty = useCart((state) => state.items.length === 0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!request || alreadyEmptied(request)) return;
    clearCart();
    markEmptied(request);
  }, [request, clearCart]);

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
            "Эта страница показывает заявку сразу после отправки из корзины. Выберите композицию или напишите нам.",
            "This page shows your request right after you send it from the bag. Choose an arrangement or message us.",
            "Questa pagina mostra la richiesta subito dopo l'invio dal carrello. Scegli una composizione o scrivici."
          )}
        </p>
        <div className="mt-8 grid gap-2.5 sm:flex">
          <Link href={`/${locale}/shop`} className="button-primary">{pick("Смотреть коллекции", "View collections", "Scopri le collezioni")}</Link>
          <Link href={`/${locale}/contact`} className="button-secondary">{pick("Связаться", "Contact us", "Contattaci")}</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell label={pick("Заявка", "Request", "Richiesta")} title={pick("Спасибо! Осталось нажать «Отправить» в WhatsApp", "Thank you! Now press Send in WhatsApp", "Grazie! Ora premi Invia su WhatsApp")}>
      <p className="mt-5 max-w-2xl text-base leading-7 text-graphite md:text-lg md:leading-8">
        {pick(
          "Мы открыли WhatsApp с готовым текстом заявки. Когда вы его отправите, мы проверим наличие цветов и подтвердим цену, доставку и время. Это ещё не оплата.",
          "We opened WhatsApp with your request ready to send. Once you send it, we check flower availability and confirm the price, delivery and time. Nothing has been paid yet.",
          "Abbiamo aperto WhatsApp con la richiesta pronta da inviare. Quando la invii, verifichiamo la disponibilità dei fiori e confermiamo prezzo, consegna e orario. Non è ancora un pagamento."
        )}
      </p>

      <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap">
        <a href={request.url} target="_blank" rel="noopener noreferrer" className="button-primary">
          {pick("WhatsApp не открылся? Нажмите здесь", "Didn't open WhatsApp? Tap here", "WhatsApp non si è aperto? Tocca qui")}
        </a>
        <button
          type="button"
          className="button-secondary"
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
      </div>
      <p role="status" className="sr-only">{copied ? pick("Текст скопирован", "Text copied", "Testo copiato") : ""}</p>

      <h2 className="checkout-heading mt-10">{pick("Что мы отправили", "What was sent", "Cosa è stato inviato")}</h2>
      <pre className="surface-panel mt-3 max-w-2xl whitespace-pre-wrap rounded-xl p-4 font-sans text-sm leading-6 text-graphite [overflow-wrap:anywhere]">{request.message}</pre>

      {bagEmpty && request.items.length ? (
        <div role="status" className="mt-6 flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-1 text-sm text-graphite">
          <span>{pick("Корзина очищена.", "Your bag has been emptied.", "Il carrello è stato svuotato.")}</span>
          <button
            type="button"
            className="min-h-11 font-medium text-ink underline underline-offset-4"
            onClick={() => {
              restoreItems(request.items);
            }}
          >
            {pick("Вернуть товары в корзину", "Undo", "Annulla")}
          </button>
        </div>
      ) : null}

      <Link href={`/${locale}/shop`} className="text-link mt-8 inline-flex">{pick("Вернуться в каталог", "Return to collections", "Torna alle collezioni")}</Link>
    </Shell>
  );
}

function Shell({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="container-shell py-12 md:py-20">
      <p className="label text-toile">{label}</p>
      {title ? <h1 className="page-title mt-4 max-w-[22ch]">{title}</h1> : null}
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

// The bag is emptied once per request: coming back to this page later (or Undo, then reload) leaves it alone.
const EMPTIED_KEY = "flowers-boutique-request-emptied";
function alreadyEmptied(request: LastRequest) {
  try {
    return sessionStorage.getItem(EMPTIED_KEY) === String(request.sentAt);
  } catch {
    return false;
  }
}
function markEmptied(request: LastRequest) {
  try {
    sessionStorage.setItem(EMPTIED_KEY, String(request.sentAt));
  } catch {
    // Without storage the bag may be emptied again on a reload; nothing is lost that Undo cannot restore.
  }
}
