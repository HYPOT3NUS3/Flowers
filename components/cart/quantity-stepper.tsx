"use client";

import { Minus, Plus } from "lucide-react";
import { Locale } from "@/lib/localization/config";
import { whatsappUrl } from "@/lib/contact/whatsapp";
import { MAX_QUANTITY } from "./cart-store";

/**
 * − 1 + buttons (44 px): easier to tap than a number field, and never accepts 0, decimals or 999.
 * At the limit it says why "+" stopped and where larger orders go, instead of capping silently.
 */
export function QuantityStepper({ value, onChange, locale, label }: { value: number; onChange: (next: number) => void; locale: Locale; label: string }) {
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const less = pick("Меньше", "Fewer", "Meno");
  const more = pick("Больше", "More", "Più");
  const button = "flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-[rgb(var(--ink-rgb)/0.06)] disabled:opacity-35";
  const atLimit = value >= MAX_QUANTITY;
  return (
    <div className="grid justify-items-start gap-1.5">
      <div role="group" aria-label={label} className="field-shell inline-flex items-center !rounded-full">
        <button type="button" className={button} aria-label={`${less}: ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
          <Minus size={16} aria-hidden="true" />
        </button>
        <output aria-live="polite" className="w-8 text-center text-sm tabular-nums">{value}</output>
        <button type="button" className={button} aria-label={`${more}: ${label}`} disabled={atLimit} onClick={() => onChange(value + 1)}>
          <Plus size={16} aria-hidden="true" />
        </button>
      </div>
      {atLimit ? (
        <p role="status" className="max-w-[28ch] text-xs leading-5 text-graphite">
          {pick(`Максимум ${MAX_QUANTITY} в одном заказе.`, `Maximum ${MAX_QUANTITY} per order.`, `Massimo ${MAX_QUANTITY} per ordine.`)}{" "}
          <a
            href={whatsappUrl(pick("Здравствуйте! Хочу сделать большой заказ.", "Hello! I would like to place a large order.", "Buongiorno! Vorrei fare un ordine grande."))}
            className="text-ink underline underline-offset-2"
          >
            {pick("Для больших заказов напишите нам в WhatsApp.", "For larger orders, message us on WhatsApp.", "Per ordini più grandi, scrivici su WhatsApp.")}
          </a>
        </p>
      ) : null}
    </div>
  );
}
