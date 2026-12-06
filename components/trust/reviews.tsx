import { reviews } from "@/content/reviews";
import { Locale } from "@/lib/localization/config";
import { text } from "@/lib/localization/strings";

/** Client reviews for one page, from content/reviews.ts. Renders nothing while there are none. */
export function Reviews({ locale, page }: { locale: Locale; page: "home" | "weddings" }) {
  const items = reviews
    .filter((review) => review.pages.includes(page))
    .map((review) => ({ quote: text(review.quote, locale), author: review.author, context: review.context ? text(review.context, locale) : "" }))
    .filter((review) => review.quote && review.author);
  if (!items.length) return null;
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);

  return (
    <section className="border-t border-[var(--border)]" aria-labelledby={`reviews-${page}`}>
      <div className="container-shell section-pad">
        <h2 id={`reviews-${page}`} data-reveal="lines" className="section-title max-w-[18ch]">{pick("Отзывы клиентов", "What clients say", "Dicono di noi")}</h2>
        <div data-reveal="stagger" className="mt-8 grid gap-5 md:mt-12 md:grid-cols-2 lg:grid-cols-3">
          {items.map((review) => (
            <figure key={review.author + review.quote.slice(0, 24)} className="surface-panel flex flex-col rounded-[1.15rem] p-6">
              <blockquote className="font-serif text-xl leading-8 text-ink [text-wrap:pretty]">“{review.quote}”</blockquote>
              <figcaption className="mt-auto pt-5 text-sm text-graphite">
                <span className="text-ink">{review.author}</span>
                {review.context ? <span className="block">{review.context}</span> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
