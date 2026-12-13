import { defaultLocale, locales } from "@/i18n/config";

/**
 * One page's address in every language, for hreflang links and the sitemap.
 * path: without the language ("" is the home page, "/about"). base: the site's address, if needed.
 */
export const languagePaths = (path: string, base = ""): Record<string, string> => ({
  ...Object.fromEntries(locales.map((locale) => [locale, `${base}/${locale}${path}`])),
  // For readers of any other language.
  "x-default": `${base}/${defaultLocale}${path}`,
});
