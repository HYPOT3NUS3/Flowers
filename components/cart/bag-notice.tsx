"use client";

import { X } from "lucide-react";
import { Locale } from "@/lib/localization/config";
import { useCart } from "./cart-store";

/** Says what changed in a saved bag since the last visit: a new price, or an arrangement no longer sold. */
export function BagNotice({ locale }: { locale: Locale }) {
  const notice = useCart((state) => state.notice);
  const dismiss = useCart((state) => state.dismissNotice);
  if (!notice) return null;
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const removed = notice.removed.join(", ");
  const repriced = notice.repriced.join(", ");
  return (
    <div className="mb-5 flex items-start gap-2 rounded-xl border border-[var(--border)] py-1 pl-4 pr-1 text-sm leading-6 text-ink">
      <div role="status" className="grid flex-1 gap-1 py-2.5">
        {removed ? <p>{pick(`Больше нельзя добавить в корзину: ${removed}.`, `No longer available for the bag: ${removed}.`, `Non più disponibile per il carrello: ${removed}.`)}</p> : null}
        {repriced ? <p>{pick(`Цена обновилась: ${repriced}.`, `The price has changed: ${repriced}.`, `Il prezzo è cambiato: ${repriced}.`)}</p> : null}
      </div>
      <button type="button" onClick={dismiss} className="grid size-11 shrink-0 place-items-center text-graphite hover:text-ink" aria-label={pick("Скрыть сообщение", "Hide this message", "Nascondi il messaggio")}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
