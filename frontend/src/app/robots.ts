import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", ...locales.map((locale) => `/${locale}/admin`)] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
