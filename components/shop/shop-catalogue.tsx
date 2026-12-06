"use client";

import { RefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductCard } from "./product-card";
import { products } from "@/content/products/products";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

const categories = [
  { id: "all", label: { ru: "Все", en: "All", it: "Tutti" } },
  { id: "signature", label: { ru: "Авторские букеты", en: "Signature bouquets", it: "Bouquet d'autore" } },
  { id: "seasonal", label: { ru: "Сезонные цветы", en: "Seasonal flowers", it: "Fiori stagionali" } },
  { id: "roses", label: { ru: "Розы", en: "Roses", it: "Rose" } },
  { id: "table", label: { ru: "Настольные композиции", en: "Table arrangements", it: "Composizioni da tavola" } },
  { id: "gifts", label: { ru: "Подарки", en: "Gifts", it: "Regali" } },
  { id: "bespoke", label: { ru: "По запросу", en: "On request", it: "Su richiesta" } }
];

/** The header's search icon (/shop?search=1) opens the shop ready to type. On its own, so the list itself is in the ready-made page. */
function FocusSearch({ target }: { target: RefObject<HTMLInputElement | null> }) {
  const wanted = useSearchParams().get("search") === "1";
  useEffect(() => {
    if (!wanted) return;
    target.current?.focus({ preventScroll: true });
    target.current?.scrollIntoView({ block: "center" });
  }, [wanted, target]);
  return null;
}

export function ShopCatalogue({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products
      .filter((product) => (category === "all" ? true : product.categories.includes(category)))
      .filter((product) => {
        if (!normalized) return true;
        const haystack = [
          text(product.title, locale),
          text(product.shortDescription, locale),
          text(product.fullDescription, locale),
          text(product.flowerComposition, locale),
          ...product.categories
        ].join(" ").toLowerCase();
        return haystack.includes(normalized);
      })
      .sort((a, b) => {
        if (sort === "price-asc") return a.exactPrice - b.exactPrice;
        if (sort === "price-desc") return b.exactPrice - a.exactPrice;
        return Number(b.featured) - Number(a.featured);
      });
  }, [category, locale, query, sort]);

  const t = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

  return (
    <div className="pb-16 md:pb-24">
      <Suspense fallback={null}><FocusSearch target={searchRef} /></Suspense>
      <div className="container-shell">
        <div className="mt-5 border-y border-[var(--border)] py-4">
          <div className="chip-row" role="group" aria-label={t("Категория", "Category", "Categoria")}>
            {categories.map((item) => (
              <button key={item.id} className="chip" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}>
                {text(item.label, locale)}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2.5 md:grid-cols-[20rem_auto] md:justify-between">
            <label className="field-shell flex min-w-0 items-center px-3">
              <Search size={17} className="shrink-0 text-graphite" aria-hidden="true" />
              <span className="sr-only">{t("Поиск", "Search", "Cerca")}</span>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-base md:text-sm"
                placeholder={t("Поиск", "Search bouquets", "Cerca bouquet")}
              />
            </label>
            <label className="field-shell flex items-center">
              <span className="sr-only">{t("Сортировка", "Sort", "Ordina")}</span>
              <select className="min-h-11 bg-transparent pl-3 text-base md:text-sm" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">{t("Рекомендуемые", "Featured", "Consigliati")}</option>
                <option value="price-asc">{t("Цена ↑", "Price ↑", "Prezzo ↑")}</option>
                <option value="price-desc">{t("Цена ↓", "Price ↓", "Prezzo ↓")}</option>
              </select>
            </label>
          </div>
        </div>
        <p className="mt-6 text-sm text-graphite" role="status">
          {countLabel(filtered.length, locale)}
        </p>
        {filtered.length ? (
          <div className="product-grid mt-4">
            {filtered.map((product, index) => <ProductCard key={product.id} product={product} locale={locale} eager={index < 4} />)}
          </div>
        ) : (
          <div className="mt-12 border-y border-[var(--border)] py-14 text-center">
            <p className="section-title">{t("Ничего не найдено.", "No results.", "Nessun risultato.")}</p>
            <p className="mt-3 text-graphite">{t("Попробуйте другую категорию или запрос.", "Try another category or search term.", "Prova un'altra categoria o una nuova ricerca.")}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** "1 композиция / 3 композиции / 12 композиций", "1 arrangement", "1 composizione". */
function countLabel(count: number, locale: Locale) {
  if (locale === "en") return `${count} ${count === 1 ? "arrangement" : "arrangements"}`;
  if (locale === "it") return `${count} ${count === 1 ? "composizione" : "composizioni"}`;
  const form = new Intl.PluralRules("ru").select(count);
  return `${count} ${form === "one" ? "композиция" : form === "few" ? "композиции" : "композиций"}`;
}
