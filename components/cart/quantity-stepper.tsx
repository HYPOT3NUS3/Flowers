"use client";

import { Minus, Plus } from "lucide-react";
import { Locale } from "@/lib/localization/config";
import { MAX_QUANTITY } from "./cart-store";

/** − 1 + buttons: easier to tap than a number field, and never accepts 0, decimals or 999. */
export function QuantityStepper({ value, onChange, locale, label }: { value: number; onChange: (next: number) => void; locale: Locale; label: string }) {
  const less = locale === "ru" ? "Меньше" : locale === "it" ? "Meno" : "Fewer";
  const more = locale === "ru" ? "Больше" : locale === "it" ? "Più" : "More";
  const button = "flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-[rgb(var(--ink-rgb)/0.06)] disabled:opacity-35";
  return (
    <div role="group" aria-label={label} className="field-shell inline-flex items-center !rounded-full">
      <button type="button" className={button} aria-label={`${less}: ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output aria-live="polite" className="w-8 text-center text-sm tabular-nums">{value}</output>
      <button type="button" className={button} aria-label={`${more}: ${label}`} disabled={value >= MAX_QUANTITY} onClick={() => onChange(value + 1)}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
