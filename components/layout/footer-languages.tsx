"use client";

import Link from "next/link";
import { Locale, locales } from "@/lib/localization/config";
import { LocaleHrefs } from "@/components/layout/locale-switcher";

/** Footer RU · EN · IT: stays on the same page, like the header switcher. */
export function FooterLanguages({ locale }: { locale: Locale }) {
  return (
    <div className="flex gap-1">
      <LocaleHrefs>{(hrefFor) => locales.map((item) => (
        <Link
          key={item}
          href={hrefFor(item)}
          hrefLang={item}
          lang={item}
          aria-current={item === locale ? "page" : undefined}
          className={`!min-w-11 ${item === locale ? "text-ink" : "text-graphite"}`}
        >
          {item.toUpperCase()}
        </Link>
      ))}</LocaleHrefs>
    </div>
  );
}
