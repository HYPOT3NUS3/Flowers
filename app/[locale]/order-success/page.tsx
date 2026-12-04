import type { Metadata } from "next";
import Link from "next/link";
import { Locale } from "@/lib/localization/config";

// Only reached from a card payment (switched off for now). Never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OrderSuccessPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const pick = (ru: string, en: string, it: string) => (locale === "ru" ? ru : locale === "it" ? it : en);
  return (
    <section className="container-shell py-20">
      <p className="label text-toile">{pick("Заказ", "Order", "Ordine")}</p>
      <h1 className="page-title mt-4">{pick("Спасибо!", "Thank you!", "Grazie!")}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-graphite">
        {pick(
          "Мы проверим заказ и подтвердим детали в WhatsApp.",
          "We will check your order and confirm the details on WhatsApp.",
          "Verificheremo l'ordine e confermeremo i dettagli su WhatsApp."
        )}
      </p>
      <Link href={`/${locale}/shop`} className="button-primary mt-8">{pick("Вернуться в каталог", "Return to collections", "Torna alle collezioni")}</Link>
    </section>
  );
}
