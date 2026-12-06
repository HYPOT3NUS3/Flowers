"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Locale } from "@/lib/localization/config";
import { whatsappUrl } from "@/lib/contact/whatsapp";

const FIELD_SELECTOR = "input:not([type=checkbox]):not([type=radio]), select, textarea";
const PHONE_QUERY = "(max-width: 767px)";

// Words and buttons it must not cover. Photos are fine.
const READABLE_SELECTOR = "p, h1, h2, h3, h4, li, dt, dd, label, summary, button, .button-primary, .button-secondary, .text-link";
const SETTLE_MS = 220;

/**
 * Round WhatsApp button. On phones it steps aside so it never covers what matters:
 * - on the first screen, while a field has focus, and near the footer,
 * - on product pages (they have a buy bar and their own WhatsApp link),
 * - while a form or another WhatsApp button is on screen,
 * - while it would sit on text or a button. It comes back once scrolling stops over a clear spot,
 *   so it does not blink in and out on the way.
 */
export function FloatingWhatsApp({ locale }: { locale: Locale }) {
  const [hidden, setHidden] = useState(false);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    let typing = false;
    let nearFooter = false;

    let frame = 0;
    let settle = 0;

    const onScreen = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    };
    const coversText = () => {
      const button = buttonRef.current;
      if (!button) return false;
      // Where the button rests, whatever its hide animation is doing. The 6px margin keeps it from touching words.
      const size = button.offsetWidth;
      const left = button.offsetLeft - 6;
      const top = button.offsetTop - 6;
      const span = size + 12;
      return [0, 0.5, 1].some((x) =>
        // Closer steps down than across: a single line of small text is under 20px tall.
        [0, 0.25, 0.5, 0.75, 1].some((y) =>
          document
            .elementsFromPoint(Math.min(left + span * x, window.innerWidth - 1), Math.min(top + span * y, window.innerHeight - 1))
            .some((element) => !button.contains(element) && element.matches(READABLE_SELECTOR))
        )
      );
    };
    const mustHide = () =>
      typing ||
      nearFooter ||
      window.scrollY < window.innerHeight * 0.4 ||
      Boolean(document.querySelector(".product-buy-bar")) ||
      [...document.querySelectorAll("main form, main a[href*='wa.me']")].some(onScreen) ||
      coversText();

    // Hides at once; shows again only after the page has been still for a moment.
    const update = () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      if (!phone.matches) {
        setHidden(false);
        return;
      }
      frame = requestAnimationFrame(() => {
        if (mustHide()) setHidden(true);
      });
      settle = window.setTimeout(() => setHidden(mustHide()), SETTLE_MS);
    };
    const onFocusIn = (event: FocusEvent) => {
      typing = event.target instanceof Element && event.target.matches(FIELD_SELECTOR);
      update();
    };
    const onFocusOut = () => {
      typing = false;
      update();
    };

    const footer = document.querySelector(".site-footer");
    // The bottom margin counts the footer as "near" a little before it appears.
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearFooter = entry.isIntersecting;
        update();
      },
      { rootMargin: "0px 0px 96px 0px" }
    );
    if (footer) observer.observe(footer);

    update();
    window.addEventListener("scroll", update, { passive: true });
    phone.addEventListener("change", update);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      phone.removeEventListener("change", update);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
    // Checked afresh on every page: moving between pages does not always scroll.
  }, [pathname]);

  const message =
    locale === "ru"
      ? "Здравствуйте! У меня есть вопрос о Flowers Boutique."
      : locale === "it"
        ? "Buongiorno! Ho una domanda su Flowers Boutique."
        : "Hello! I have a question about Flowers Boutique.";
  const label =
    locale === "ru"
      ? "Написать в WhatsApp"
      : locale === "it"
        ? "Scrivi su WhatsApp"
        : "Message on WhatsApp";

  return (
    <a
      ref={buttonRef}
      className="whatsapp-float"
      data-hidden={hidden}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      href={whatsappUrl(message)}
      aria-label={label}
    >
      <MessageCircle size={24} strokeWidth={1.8} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </a>
  );
}
