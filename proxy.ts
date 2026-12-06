import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./lib/localization/config";

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always"
});

export const config = {
  // Every page address, so one without a language (/xyz, /shop) goes to the visitor's language.
  // Files (anything with a dot), the API and Next's own addresses are left alone.
  matcher: ["/", "/((?!api|_next|_vercel|.*\\..*).*)"]
};
