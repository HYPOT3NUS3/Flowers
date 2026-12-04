"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Locale } from "@/lib/localization/config";

const consentKey = "flowers-cookie-consent";

function subscribeToConsent(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === consentKey || event.key === null) onChange();
  }

  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

function shouldShowConsent() {
  try {
    return window.localStorage.getItem(consentKey) !== "accepted";
  } catch {
    return true;
  }
}

function serverConsentSnapshot() {
  return false;
}

export function CookieConsent({ locale }: { locale: Locale }) {
  const [dismissed, setDismissed] = useState(false);
  const visible = useSyncExternalStore(
    subscribeToConsent,
    shouldShowConsent,
    serverConsentSnapshot
  );

  const show = visible && !dismissed;
  const barRef = useRef<HTMLDivElement>(null);

  // Floating buttons (WhatsApp, order bars) sit above the bar instead of under it.
  useEffect(() => {
    const root = document.documentElement;
    const bar = barRef.current;
    if (!show || !bar) {
      root.style.removeProperty("--cookie-offset");
      return;
    }
    const update = () => root.style.setProperty("--cookie-offset", `${bar.offsetHeight + 8}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--cookie-offset");
    };
  }, [show]);

  if (!show) return null;

  const copy =
    locale === "ru"
      ? { text: "Мы используем только необходимые cookie.", more: "Подробнее", label: "Cookie" }
      : locale === "it"
        ? { text: "Usiamo solo cookie necessari.", more: "Dettagli", label: "Cookie" }
        : { text: "We only use necessary cookies.", more: "Details", label: "Cookies" };

  return (
    <div ref={barRef} role="region" aria-label={copy.label} className="cookie-bar fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 z-50 rounded-xl border border-[var(--border)] bg-porcelain py-1.5 pl-4 pr-1.5 shadow-[0_8px_24px_-12px_rgb(var(--ink-rgb)/0.35)] md:left-1/2 md:right-auto md:w-[min(92vw,520px)] md:-translate-x-1/2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs leading-5 text-graphite md:text-sm">
          {copy.text}{" "}
          <Link href={`/${locale}/cookies`} className="inline-flex min-h-6 items-center underline underline-offset-2">{copy.more}</Link>
        </p>
        <button
          className="button-primary shrink-0 !min-h-11 !px-5"
          onClick={() => {
            try {
              window.localStorage.setItem(consentKey, "accepted");
            } catch {
              // Allow dismissal for this page even when storage is unavailable.
            }
            setDismissed(true);
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
}
