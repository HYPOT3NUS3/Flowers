import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { photos } from "@/content/photos";
import { services } from "@/content/site";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

/**
 * One photo tile per studio service. The home page shows all four; other pages leave out the
 * service they are about (`current`) and any in `exclude`, so the same card never repeats the page.
 */
export function ServiceTiles({ locale, current, exclude = [], heroPhoto }: { locale: Locale; current?: string; exclude?: string[]; heroPhoto?: string }) {
  const shown = services
    // Also skip a tile whose photo is already this page's hero photo.
    .filter((service) => service.href !== current && !exclude.includes(service.href) && photos.services[service.slug].src !== heroPhoto).slice(0, current || exclude.length || heroPhoto ? 3 : 4);
  const columns = shown.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";
  return (
    <div data-reveal="stagger" className={`grid grid-cols-2 gap-x-3 gap-y-8 lg:gap-x-5 ${columns}`}>
      {shown.map((service, index) => {
        // Three tiles in two columns: the third spans the row so no empty gap is left.
        const wide = shown.length === 3 && index === 2;
        const photo = photos.services[service.slug];
        return (
          <Link
            key={service.slug}
            href={`/${locale}${service.href}`}
            className={`group block min-w-0 ${wide ? "col-span-2 lg:col-span-1" : ""}`}
          >
            <div className={`lift-card photo-frame relative overflow-hidden rounded-[0.6rem] bg-powder ${wide ? "aspect-[16/10] lg:aspect-[3/4]" : "aspect-[3/4]"}`}>
              <Image src={photo.src} alt={text(photo.alt, locale)} fill sizes={wide ? "(max-width: 1023px) 96vw, 32vw" : "(max-width: 1023px) 48vw, 24vw"} quality={85} className="object-cover" style={{ objectPosition: photo.focus.tile }} />
            </div>
            <h3 className="mt-3 flex items-start justify-between gap-2 font-serif text-[1.35rem] font-medium leading-tight md:text-[1.6rem]">
              <span className="min-w-0 break-words">{text(service.title, locale)}</span>
              <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.5} className="tile-arrow mt-1 shrink-0 text-toile" />
            </h3>
            {/* Phones: a short two-line description; wider screens: all of it. */}
            <p className="mt-1 line-clamp-2 text-[0.82rem] leading-5 text-graphite sm:mt-1.5 sm:line-clamp-none sm:text-sm sm:leading-6 sm:[text-wrap:pretty]">{text(service.body, locale)}</p>
          </Link>
        );
      })}
    </div>
  );
}
