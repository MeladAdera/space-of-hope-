import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import { languagePaths } from "./language-paths";

/**
 * A page's title and description, for the browser tab, search results and the
 * card shown when the link is shared (WhatsApp, Facebook, X).
 * A page that sets its own openGraph replaces the layout's whole openGraph,
 * so every page passes through here, and the share image is set here too.
 */
const SHARE_IMAGE = { width: 1200, height: 630 } as const;

/** The share image has words on it, so each language has its own. */
const SHARE_IMAGE_URL: Record<Locale, string> = { ar: "/og-image.png", en: "/og-image-en.png" };
const OG_LOCALE: Record<Locale, string> = { ar: "ar_SY", en: "en_US" };

export async function pageMetadata({
  title,
  description,
  image,
  path,
}: {
  title: string;
  description: string;
  /** Another 1200 × 630 share image, such as a leaf's. */
  image?: { url: string; alt: string };
  /** The page's address without the language ("" is home). Leave it out for pages with no address of their own. */
  path?: string;
}): Promise<Metadata> {
  const [locale, common, t] = await Promise.all([getLocale(), getTranslations("Common"), getTranslations("Metadata")]);
  const images = [{ ...SHARE_IMAGE, ...(image ?? { url: SHARE_IMAGE_URL[locale], alt: t("shareImageAlt") }) }];
  const url = path === undefined ? undefined : `/${locale}${path}`;
  return {
    title,
    description,
    // This page's own address, and the same page in the other languages (hreflang).
    alternates: url === undefined ? undefined : { canonical: url, languages: languagePaths(path!) },
    openGraph: { type: "website", siteName: common("appName"), locale: OG_LOCALE[locale], url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
