import type { MetadataRoute } from "next";
import { getCities } from "@/features/cities/data";
import { locales } from "@/i18n/config";
import { languagePaths } from "@/lib/language-paths";
import { siteUrl } from "@/lib/site-url";

/** The fixed pages, then one page per city tree: each one in every language. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const cities = await getCities();
  const pages = [
    { path: "", changeFrequency: "daily" as const, priority: 1 },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.5 },
    { path: "/services", changeFrequency: "monthly" as const, priority: 0.4 },
    ...cities.map((city) => ({ path: `/${city.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
  return pages.flatMap(({ path, ...page }) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      alternates: { languages: languagePaths(path, base) },
      ...page,
    })),
  );
}
