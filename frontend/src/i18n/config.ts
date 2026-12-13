/**
 * Languages the site supports.
 * To add one: add it here, add messages/<locale>/ (same files and keys as ar; see docs/i18n.md), and add its city names in db/seeds/001_cities.sql.
 */
export const locales = ["ar", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

const RTL_LOCALES = new Set<string>(["ar"]);

export const getDirection = (locale: string): "rtl" | "ltr" =>
  RTL_LOCALES.has(locale) ? "rtl" : "ltr";
