import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/page-metadata";
import { AboutPage } from "@/features/about/components/about-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return pageMetadata({
    title: `${t("About.metaTitle")} · ${t("Common.appName")}`,
    description: t("About.metaDescription"),
  });
}

export default function Page() {
  return <AboutPage />;
}
