/** Structured data as text for a <script> tag. "<" is escaped so no product text can ever close the tag. */
export function jsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
