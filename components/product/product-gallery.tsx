"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { Locale } from "@/lib/localization/config";

/**
 * Product photos. Phones: one photo per swipe (scroll snap) with dots when there are several.
 * Tablet and desktop: the photos stack in a column that stays in view while the details scroll.
 * Tapping a photo opens it full screen, where it can be pinch-zoomed; Escape or × closes it.
 */
export function ProductGallery({ images, title, locale }: { images: string[]; title: string; locale: Locale }) {
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const several = images.length > 1;

  const open = (image: string) => {
    setZoomed(image);
    dialog.current?.showModal();
  };

  return (
    <div className="md:sticky md:top-28">
      <div
        ref={track}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] md:grid md:gap-4 md:overflow-visible [&::-webkit-scrollbar]:hidden"
        onScroll={(event) => {
          const el = event.currentTarget;
          setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
        aria-roledescription={several ? pick("галерея", "gallery", "galleria") : undefined}
      >
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            data-enter={index === 0 ? true : undefined}
            onClick={() => open(image)}
            aria-label={`${pick("Открыть фото крупно", "Open photo full screen", "Apri la foto a schermo intero")}${several ? ` (${index + 1}/${images.length})` : ""}`}
            className="photo-frame relative aspect-[4/5] max-h-[78svh] w-full shrink-0 snap-center cursor-zoom-in overflow-hidden bg-powder md:max-h-[calc(100svh-9rem)] md:rounded-[0.6rem]"
          >
            <ProductImage src={image} alt={title} loading={index === 0 ? "eager" : "lazy"} sizes="(max-width: 767px) 100vw, 56vw" className="block h-full w-full object-cover" />
          </button>
        ))}
      </div>

      {several ? (
        <div className="mt-3 flex justify-center gap-1 md:hidden">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`${pick("Фото", "Photo", "Foto")} ${index + 1}/${images.length}`}
              aria-current={index === active ? "true" : undefined}
              className="flex h-11 w-7 items-center justify-center"
              onClick={() => track.current?.scrollTo({ left: index * track.current.clientWidth, behavior: "smooth" })}
            >
              <span className={`block h-2 w-2 rounded-full transition-colors ${index === active ? "bg-ink" : "bg-[rgb(var(--ink-rgb)/0.25)]"}`} />
            </button>
          ))}
        </div>
      ) : null}

      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => setZoomed(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-[rgb(var(--scrim-rgb)/0.94)] p-0 backdrop:bg-transparent"
      >
        {zoomed ? (
          <div className="relative flex h-full w-full items-center justify-center overflow-auto [touch-action:pinch-zoom_pan-x_pan-y]">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-size original for zooming */}
            <img src={zoomed} alt={title} className="max-h-full max-w-full object-contain" />
          </div>
        ) : null}
        <button
          type="button"
          autoFocus
          onClick={() => dialog.current?.close()}
          aria-label={pick("Закрыть", "Close", "Chiudi")}
          className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center rounded-full bg-porcelain text-ink"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </dialog>
    </div>
  );
}
