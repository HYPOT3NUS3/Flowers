import { LocalizedText } from "@/lib/localization/strings";

/**
 * About page content. OWNER: fill these in (all three languages). Anything left empty is simply
 * not shown, so the page never displays invented facts or [placeholder] text.
 */
export type AboutContent = {
  /** The florist's name, e.g. "Victoria T." */
  floristName: string;
  /** The florist's role, e.g. "Founder and florist". */
  floristRole: LocalizedText;
  /** Who the florist is and how the studio began: one paragraph per entry. */
  story: LocalizedText[];
  /** The studio: where it is and what it is like to visit or order. */
  studio: LocalizedText;
  /** Where the studio works, e.g. "Como, Lake Como". */
  location: LocalizedText;
  /** A few real numbers, e.g. { value: "2018", label: { en: "working since", … } }. */
  facts: { value: string; label: LocalizedText }[];
};

const empty: LocalizedText = { ru: "", en: "", it: "" };

export const aboutContent: AboutContent = {
  floristName: "", // OWNER: florist's name
  floristRole: empty, // OWNER: e.g. "Основатель и флорист" / "Founder and florist" / "Fondatrice e fiorista"
  story: [], // OWNER: one or more paragraphs about the florist and how the studio began
  studio: empty, // OWNER: the studio, how and where it works
  location: empty, // OWNER: e.g. "Комо, озеро Комо" / "Como, Lake Como" / "Como, Lago di Como"
  facts: [] // OWNER: real numbers only, e.g. year started, weddings designed, towns delivered to
};
