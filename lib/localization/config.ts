export const locales = ["ru", "en", "it"] as const;
export type Locale = (typeof locales)[number];
// Visitors whose browser language is not ru/en/it (German, French, Spanish…) get English.
// A language the visitor picked by hand (NEXT_LOCALE cookie) still wins.
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  ru: "RU",
  en: "EN",
  it: "IT"
};

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
