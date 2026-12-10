import type { MetadataRoute } from "next";
import { getCities } from "@/features/cities/data";
import { siteUrl } from "@/lib/site-url";

/** The fixed pages, then one page per city tree. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const cities = await getCities();
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/services`, changeFrequency: "monthly", priority: 0.4 },
    ...cities.map((city) => ({ url: `${base}/${city.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
