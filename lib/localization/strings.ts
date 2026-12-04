import { Locale } from "./config";

export type LocalizedText = {
  ru: string;
  en: string;
  it: string;
};

export function text(value: LocalizedText, locale: Locale) {
  return value[locale] || value.ru;
}

const numberLocales: Record<Locale, string> = { ru: "ru-RU", en: "en-IE", it: "it-IT" };

/** Euro price written the way each language writes it: "3 000 €", "€3,000", "3.000 €". */
export function formatCurrency(value: number, locale: Locale = "en") {
  return new Intl.NumberFormat(numberLocales[locale], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    useGrouping: "always"
  }).format(value);
}

export function formatDate(date: string, locale: Locale) {
  const map: Record<Locale, string> = {
    ru: "ru-RU",
    en: "en-GB",
    it: "it-IT"
  };
  return new Intl.DateTimeFormat(map[locale], {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(new Date(date));
}
