"use client";

import { useSearchParams } from "next/navigation";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Locale } from "@/lib/localization/config";

export type EnquirySubjects = Record<"product" | "event" | "service", Record<string, string>>;

/**
 * The full enquiry form, headed by what the visitor came from (?product=, ?event= or ?service=).
 * Only known subjects count: free text from a link is never shown or put into the message.
 */
export function ContactForm({ locale, subjects }: { locale: Locale; subjects: EnquirySubjects }) {
  const search = useSearchParams();
  const subject = (["product", "event", "service"] as const)
    .map((kind) => {
      const value = search.get(kind);
      return value && Object.hasOwn(subjects[kind], value) ? subjects[kind][value] : undefined;
    })
    .find(Boolean);
  return <EnquiryForm locale={locale} subject={subject} variant="full" />;
}
