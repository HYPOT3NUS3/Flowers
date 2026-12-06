"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Locale, localeNames, locales } from "@/lib/localization/config";

/** Same page, other language: swap the first path segment. */
export function switchLocale(pathname: string, nextLocale: Locale) {
  const parts = pathname.split("/");
  parts[1] = nextLocale;
  return parts.join("/") || `/${nextLocale}`;
}

type HrefFor = (nextLocale: Locale) => string;

// What an enquiry is about (/contact?product=...): kept when the language changes.
const CONTEXT_PARAMS = ["product", "service", "event"];

function WithContext({ children }: { children: (hrefFor: HrefFor) => React.ReactNode }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const kept = new URLSearchParams(CONTEXT_PARAMS.flatMap((key) => (search.get(key) ? [[key, search.get(key)!]] : []))).toString();
  return children((item) => `${switchLocale(pathname, item)}${kept ? `?${kept}` : ""}`);
}

/** Gives its children the address of this page in another language. Plain links are in the first HTML; the context joins on the device. */
export function LocaleHrefs({ children }: { children: (hrefFor: HrefFor) => React.ReactNode }) {
  const pathname = usePathname();
  return <Suspense fallback={children((item) => switchLocale(pathname, item))}><WithContext>{children}</WithContext></Suspense>;
}

function LocaleOptions({ locale, onPick }: { locale: Locale; onPick?: () => void }) {
  const t = useTranslations("header");

  return <LocaleHrefs>{(hrefFor) => locales.map((item) => (
    <Link
      key={item}
      href={hrefFor(item)}
      hrefLang={item}
      lang={item}
      aria-label={`${localeNames[item]}, ${t(`languageNames.${item}`)}`}
      aria-current={item === locale ? "page" : undefined}
      className="lang-glass-option"
      onClick={onPick}
    >
      {localeNames[item]}
    </Link>
  ))}</LocaleHrefs>;
}

/**
 * Header language switcher. Tablet and desktop: RU · EN · IT in one frosted pill.
 * Phones: the current language as plain text that opens the three choices below it.
 */
export function LocaleSwitcher({ locale }: { locale: Locale }) {
  const t = useTranslations("header");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="lang-glass">
      <nav className="lang-glass-inline lang-glass-surface" aria-label={t("languageList")}>
        <LocaleOptions locale={locale} />
      </nav>

      <button
        ref={triggerRef}
        type="button"
        className="lang-glass-trigger"
        aria-expanded={open}
        aria-controls={popoverId}
        aria-label={t("languageButton", { language: t(`languageNames.${locale}`) })}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">{localeNames[locale]}</span>
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" className="lang-glass-chevron" />
      </button>
      {open ? (
        <nav id={popoverId} className="lang-glass-popover lang-glass-surface" aria-label={t("languageList")}>
          <LocaleOptions locale={locale} onPick={() => setOpen(false)} />
        </nav>
      ) : null}
    </div>
  );
}
