import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/events/event-card";
import { archivedEvents } from "@/content/events/events";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "archive", "/events/archive");
}

export default async function EventsArchivePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const past = archivedEvents();
  if (!past.length) notFound();
  return (
    <section className="container-shell py-8 md:py-14">
      <p className="label text-toile">{locale === "ru" ? "Архив" : locale === "it" ? "Archivio" : "Archive"}</p>
      <h1 className="page-title editorial-italic mt-4">{locale === "ru" ? "Как это было" : locale === "it" ? "Eventi passati" : "Past events"}</h1>
      <div className="mt-6 grid md:mt-10 gap-5 md:grid-cols-3">
        {past.map((event) => <EventCard key={event.id} event={event} locale={locale} />)}
      </div>
    </section>
  );
}
