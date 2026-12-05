"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Locale } from "@/lib/localization/config";
import { whatsappUrl } from "@/lib/contact/whatsapp";

const FIELD_SELECTOR = "input:not([type=checkbox]):not([type=radio]), select, textarea";
const PHONE_QUERY = "(max-width: 767px)";

/**
 * Round WhatsApp button. On phones it steps aside so it never covers what matters:
 * - on the first screen (the hero has its own buttons, the mobile menu has WhatsApp too),
 * - while a form is in the lower part of the screen or a field has focus (it would sit on the fields),
 * - near the footer (so it never sits on the last lines of a page or on the footer links).
 */
export function FloatingWhatsApp({ locale }: { locale: Locale }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia(PHONE_QUERY);
    let typing = false;
    let nearFooter = false;
    let onFirstScreen = true;

    // A form reaching into the bottom 18% of the screen, where the button sits. Checked live
    // because forms such as checkout only appear once the page has loaded the bag.
    const formNearButton = () => {
      const bandTop = window.innerHeight * 0.82;
      return [...document.querySelectorAll("main form")].some((form) => {
        const rect = form.getBoundingClientRect();
        return rect.bottom > bandTop && rect.top < window.innerHeight;
      });
    };
    const update = () => {
      onFirstScreen = window.scrollY < window.innerHeight * 0.4;
      setHidden(phone.matches && (typing || nearFooter || onFirstScreen || formNearButton()));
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
      observer.disconnect();
      window.removeEventListener("scroll", update);
      phone.removeEventListener("change", update);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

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
