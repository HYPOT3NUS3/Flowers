import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { EventCard } from "@/components/events/event-card";
import { archivedEvents, upcomingEvents } from "@/content/events/events";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { photos } from "@/content/photos";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "events", "/events", { image: photos.services["events-workshops"].src });
}

export default async function EventsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const events = upcomingEvents();
  const hasArchive = archivedEvents().length > 0;
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  const copy = {
    label: pick("Календарь", "Schedule", "Calendario"),
    title: pick("Мероприятия и мастер-классы", "Events and workshops", "Eventi e workshop"),
    archive: pick("Как это было", "Past events", "Eventi passati"),
    privateLabel: pick("По запросу", "On request", "Su richiesta"),
    emptyTitle: pick("Частный мастер-класс для вашей компании", "A private workshop for your group", "Un workshop privato per il tuo gruppo"),
    emptyText: pick(
      "Мы проводим мастер-классы и цветочные встречи для небольших компаний, в том числе частным образом: для гостей виллы, девичника или команды. Напишите, что вы задумали, и мы предложим формат и дату.",
      "We host workshops and flower gatherings for small groups, including private ones for villa guests, a bridal party or a team. Tell us what you have in mind and we will suggest a format and a date.",
      "Organizziamo workshop e incontri floreali per piccoli gruppi, anche privati: per gli ospiti di una villa, un addio al nubilato o un team. Raccontaci la tua idea e ti proporremo formato e data."
    ),
    cta: pick("Запросить частный мастер-класс", "Request a private workshop", "Richiedi un workshop privato")
  };

  return (
    <section className="container-shell py-8 md:py-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="label text-toile">{events.length ? copy.label : copy.privateLabel}</p>
          <h1 className="page-title editorial-italic mt-4 max-w-full break-words">{copy.title}</h1>
        </div>
        {hasArchive ? <Link href={`/${locale}/events/archive`} className="button-secondary self-start md:self-auto">{copy.archive}</Link> : null}
      </div>
      {events.length ? (
        <div className="mt-6 grid gap-5 md:mt-10 md:grid-cols-3">
          {events.map((event) => <EventCard key={event.id} event={event} locale={locale} />)}
        </div>
      ) : (
        <div className="surface-panel mt-8 max-w-2xl rounded-xl p-6 md:mt-12 md:p-10">
          <h2 className="section-title">{copy.emptyTitle}</h2>
          <p className="mt-4 leading-7 text-graphite">{copy.emptyText}</p>
          <Link href={`/${locale}/contact?service=workshop`} className="button-primary mt-6 w-full sm:w-auto">{copy.cta}</Link>
        </div>
      )}
    </section>
  );
}
