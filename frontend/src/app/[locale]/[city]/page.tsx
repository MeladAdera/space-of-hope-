import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { getCities, getCity } from "@/features/cities/data";
import { CityView } from "@/features/city/components/city-view";
import { getLeaf } from "@/features/leaves/data";
import { drawnKind } from "@/features/leaves/leaf-look";
import { LEAF_PARAM, leafPreviewImage } from "@/features/leaves/leaf-link";
import { localized } from "@/lib/localized";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/[city]">): Promise<Metadata> {
  const { city: slug } = await params;
  const leafId = (await searchParams)[LEAF_PARAM];
  const [city, leaf, locale, t] = await Promise.all([
    getCity(slug),
    typeof leafId === "string" ? getLeaf(leafId) : null,
    getLocale(),
    getTranslations("Metadata"),
  ]);
  // A missing city shows the not-found page (Next marks it noindex, see docs/DEPLOY.md).
  if (!city) notFound();
  const name = localized(city.name, locale);

  // A shared leaf link: its own preview, with the leaf's words as the description.
  if (leaf && leaf.city.slug === slug) {
    return pageMetadata({
      title: t("leafTitle", { city: name }),
      description: leaf.body,
      image: { url: leafPreviewImage(drawnKind(leaf), locale), alt: t("leafImageAlt") },
      // With the leaf, so link previews keep showing this leaf and not the whole city.
      path: `/${slug}?${LEAF_PARAM}=${encodeURIComponent(leaf.id)}`,
    });
  }
  return pageMetadata({ title: t("cityTitle", { city: name }), description: t("cityDescription", { city: name }), path: `/${slug}` });
}

export default function CityPage({ params }: PageProps<"/[locale]/[city]">) {
  return (
    <Suspense fallback={<CityPageSkeleton />}>
      <CityPageContent params={params} />
    </Suspense>
  );
}

async function CityPageContent({ params }: Pick<PageProps<"/[locale]/[city]">, "params">) {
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
