/**
 * Languages the site supports.
 * To add one: add it here, add messages/<locale>/ (copy the ar folder and translate it), and add its city names in the database.
 */
export const locales = ["ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ar";

const RTL_LOCALES = new Set<string>(["ar"]);

export const getDirection = (locale: string): "rtl" | "ltr" =>
  RTL_LOCALES.has(locale) ? "rtl" : "ltr";
