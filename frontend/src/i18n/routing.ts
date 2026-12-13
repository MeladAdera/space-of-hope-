import { defineRouting } from "next-intl/routing";
import { defaultLocale, locales } from "./config";

/** Every language has its own address: /ar/aleppo, /en/aleppo. */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "always",
  // An address without a language is always Arabic: old shared links keep working the same
  // for everyone. Visitors change the language with the switcher.
  localeDetection: false,
  localeCookie: false,
  // The pages' own metadata lists the other languages (lib/page-metadata.ts).
  alternateLinks: false,
});
