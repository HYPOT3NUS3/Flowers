import { LocalizedText } from "@/lib/localization/strings";

/**
 * Client reviews. OWNER: add real reviews only, with the client's permission. While this list is
 * empty the reviews section is not shown anywhere.
 */
export type Review = {
  /** The review in the language it was written in, or translated, in all three languages. */
  quote: LocalizedText;
  /** How the client agreed to be named, e.g. "Anna, Milan". */
  author: string;
  /** Optional: what it was for, e.g. "Wedding at Villa …, June 2026". */
  context?: LocalizedText;
  /** Pages it appears on. */
  pages: ("home" | "weddings")[];
};

export const reviews: Review[] = [];
