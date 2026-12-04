import { redirect } from "next/navigation";
import { Locale } from "@/lib/localization/config";
import { pageMetadata } from "@/lib/seo/page-metadata";
import { photos } from "@/content/photos";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return pageMetadata(locale, "workshops", "/workshops", { image: photos.services["events-workshops"].src });
}

export default async function WorkshopsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  redirect(`/${locale}/events`);
}
