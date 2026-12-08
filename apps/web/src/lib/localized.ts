import type { LocalizedText } from "@/lib/api/types";

/** The text in the given language, or Arabic when that language is missing. */
export const localized = (text: LocalizedText, locale: string): string =>
  text[locale] ?? text.ar;
