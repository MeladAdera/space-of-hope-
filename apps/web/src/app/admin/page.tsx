import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/container";
import { AdminApp } from "@/features/admin/components/admin-app";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default function AdminPage() {
  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <AdminApp />
    </Container>
  );
}
