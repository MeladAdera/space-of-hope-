import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { getCities, getCity } from "@/features/cities/data";
import { CityView } from "@/features/city/components/city-view";
import { localized } from "@/lib/localized";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params }: PageProps<"/[city]">): Promise<Metadata> {
  const { city: slug } = await params;
  const [city, locale, t] = await Promise.all([getCity(slug), getLocale(), getTranslations("Metadata")]);
  // A missing city shows the not-found page (Next marks it noindex, see docs/DEPLOY.md).
  if (!city) notFound();
  const name = localized(city.name, locale);
  return pageMetadata({ title: t("cityTitle", { city: name }), description: t("cityDescription", { city: name }) });
}

export default function CityPage({ params }: PageProps<"/[city]">) {
  return (
    <Suspense fallback={<CityPageSkeleton />}>
      <CityPageContent params={params} />
    </Suspense>
  );
}

async function CityPageContent({ params }: Pick<PageProps<"/[city]">, "params">) {
  const { city: slug } = await params;
  const [city, cities, locale] = await Promise.all([getCity(slug), getCities(), getLocale()]);
  if (!city) notFound();

  // Names go to the browser already in the page's language.
  const toOption = (c: typeof city) => ({ slug: c.slug, name: localized(c.name, locale) });
  return <CityView city={toOption(city)} cities={cities.map(toOption)} />;
}

function CityPageSkeleton() {
  return (
    <Container className="flex flex-col items-center gap-6">
      <Skeleton className="h-11 w-full max-w-sm self-start rounded-full" />
      <Skeleton className="h-10 w-72" />
      <Skeleton className="aspect-[600/520] w-[min(100%,46rem)] rounded-full" />
    </Container>
  );
}
