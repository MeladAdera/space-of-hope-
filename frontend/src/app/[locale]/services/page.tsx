import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getCities } from "@/features/cities/data";
import { ServicesPage } from "@/features/services/components/services-page";
import { getServiceStats } from "@/features/services/stats";
import { localized } from "@/lib/localized";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return pageMetadata({
    title: `${t("Services.metaTitle")} · ${t("Common.appName")}`,
    description: t("Services.metaDescription"),
    path: "/services",
  });
}

export default async function Page() {
  const [cities, stats, locale] = await Promise.all([getCities(), getServiceStats(), getLocale()]);
  // Names go to the browser already in the page's language.
  const options = cities.map((c) => ({ slug: c.slug, name: localized(c.name, locale) }));
  return <ServicesPage cities={options} volunteers={stats.volunteers} />;
}
