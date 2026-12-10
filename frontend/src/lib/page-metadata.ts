import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/**
 * A page's title and description, for the browser tab, search results and the
 * card shown when the link is shared (WhatsApp, Facebook, X).
 * A page that sets its own openGraph replaces the layout's whole openGraph,
 * so every page passes through here, and the share image is set here too.
 */
const SHARE_IMAGE = { url: "/og-image.png", width: 1200, height: 630 } as const;

export async function pageMetadata({
  title,
  description,
  image,
}: {
  title: string;
  description: string;
  /** Another 1200 × 630 share image, such as a leaf's. */
  image?: { url: string; alt: string };
}): Promise<Metadata> {
  const [common, t] = await Promise.all([getTranslations("Common"), getTranslations("Metadata")]);
  const images = [image ? { ...SHARE_IMAGE, ...image } : { ...SHARE_IMAGE, alt: t("shareImageAlt") }];
  return {
    title,
    description,
    openGraph: { type: "website", siteName: common("appName"), locale: "ar_SY", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
