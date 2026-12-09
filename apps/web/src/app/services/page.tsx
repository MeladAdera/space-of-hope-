import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ServicesComingSoon } from "@/features/services/components/services-coming-soon";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: `${t("Services.metaTitle")} · ${t("Common.appName")}`,
    description: t("Services.metaDescription"),
  };
}

export default function ServicesPage() {
  return <ServicesComingSoon />;
}
