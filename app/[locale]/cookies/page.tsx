import { LegalPage } from "@/components/legal/legal-page";
import { legalDocs } from "@/content/legal";
import { Locale } from "@/lib/localization/config";

export default async function CookiesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <LegalPage doc={legalDocs.cookies[locale]} />;
}
