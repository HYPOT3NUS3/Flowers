"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Locale, locales } from "@/lib/localization/config";
import { switchLocale } from "@/components/layout/locale-switcher";

/** Footer RU · EN · IT: stays on the same page, like the header switcher. */
export function FooterLanguages({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 pt-3">
      {locales.map((item) => (
        <Link
          key={item}
          href={switchLocale(pathname, item)}
          hrefLang={item}
          lang={item}
          aria-current={item === locale ? "page" : undefined}
          className={`!min-w-11 justify-center ${item === locale ? "text-ink" : "text-graphite"}`}
        >
          {item.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
