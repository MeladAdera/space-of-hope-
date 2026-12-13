import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCities } from "@/features/cities/data";
import { Chapter, ChapterColumns } from "@/features/home/components/chapter";
import { FeaturedChapter } from "@/features/home/components/featured-chapter";
import { FinaleChapter } from "@/features/home/components/finale-chapter";
import { Hero } from "@/features/home/components/hero";
import { HomeStory } from "@/features/home/components/home-story";
import { IntroChapter } from "@/features/home/components/intro-chapter";
import { PlantChapter } from "@/features/home/components/plant-chapter";
import { WebsiteJsonLd } from "@/features/home/components/website-json-ld";
import { localized } from "@/lib/localized";
import { pageMetadata } from "@/lib/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({ title: t("title"), description: t("description"), path: "" });
}

/**
 * The home page tells one story in five full-screen chapters:
 * photos → why → plant your leaf → what others wrote → the tree blooms.
 * Every scroll moves one chapter; a vine grows down through them. See docs/home.md.
 */
export default function HomePage() {
  return (
    <>
      <WebsiteJsonLd />
      <HomeStory>
        <Hero />
        <IntroChapter />
        <Suspense fallback={<CityChaptersSkeleton />}>
          <CityChapters />
        </Suspense>
        <FinaleChapter />
      </HomeStory>
    </>
  );
}

async function CityChapters() {
  const [cities, locale] = await Promise.all([getCities(), getLocale()]);
  const options = cities.map((city) => ({ slug: city.slug, name: localized(city.name, locale) }));

  return (
    <>
      <PlantChapter cities={options} />
      <FeaturedChapter />
    </>
  );
}

/** Same size as the plant chapter, so nothing jumps when the cities arrive. */
function CityChaptersSkeleton() {
  return (
    <Chapter name="loading" aria-hidden>
      <ChapterColumns>
        <div className="space-y-3">
          <Skeleton className="h-8 w-40" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 12 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-20 rounded-full" />
            ))}
          </div>
        </div>
      </ChapterColumns>
    </Chapter>
  );
}
