import { InstagramIcon } from "@/components/ui/instagram-icon";
import { siteSettings } from "@/content/site";
import { Locale } from "@/lib/localization/config";

/** A short band pointing to the studio's Instagram, where recent work is posted. */
export function InstagramBand({ locale }: { locale: Locale }) {
  if (!siteSettings.instagramUrl) return null;
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  return (
    <section className="border-t border-[var(--border)]">
      <div className="container-shell flex flex-col gap-5 py-12 md:flex-row md:items-center md:justify-between md:py-16">
        <div>
          <h2 className="section-title">{pick("Свежие работы в Instagram", "Recent work on Instagram", "Lavori recenti su Instagram")}</h2>
          <p className="mt-3 max-w-[48ch] text-graphite">
            {pick(
              "Букеты, свадьбы и оформление, которые мы делаем сейчас.",
              "The bouquets, weddings and decorations we are working on now.",
              "Bouquet, matrimoni e allestimenti a cui lavoriamo adesso."
            )}
          </p>
        </div>
        <a href={siteSettings.instagramUrl} target="_blank" rel="noreferrer" className="button-secondary shrink-0 self-start md:self-auto">
          <InstagramIcon size={18} />
          {siteSettings.instagram}
        </a>
      </div>
    </section>
  );
}
