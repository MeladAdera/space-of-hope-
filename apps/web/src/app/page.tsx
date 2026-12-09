import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCities } from "@/features/cities/data";
import { EndingTree } from "@/features/home/components/ending-tree";
import { FeaturedLeaves } from "@/features/home/components/featured-leaves";
import { Hero } from "@/features/home/components/hero";
import { IntroSection } from "@/features/home/components/intro-section";
import { PlantSection } from "@/features/home/components/plant-section";
import { StoryThread } from "@/features/home/components/story-thread";
import { StoryProvider } from "@/features/home/story-context";
import { localized } from "@/lib/localized";

/**
 * The home page tells one story, top to bottom:
 * photos → why → plant your leaf → what others wrote → the tree blooms.
 * A thin "thread" runs down the side and grows as you scroll.
 */
export default function HomePage() {
  return (
    <StoryProvider>
      <Hero />
      <div className="mx-auto max-w-xl overflow-x-clip">
        <StoryThread>
          <IntroSection />
          <Suspense fallback={<CitySectionsSkeleton />}>
            <CitySections />
          </Suspense>
        </StoryThread>
      </div>
      <EndingTree />
    </StoryProvider>
  );
}

async function CitySections() {
  const [cities, locale] = await Promise.all([getCities(), getLocale()]);
  const options = cities.map((city) => ({ slug: city.slug, name: localized(city.name, locale) }));

  return (
    <>
      <PlantSection cities={options} />
      <FeaturedLeaves cities={options} />
    </>
  );
}

function CitySectionsSkeleton() {
  return (
    <div className="space-y-3 ps-6 pe-14 pt-12 pb-10 sm:ps-8">
      <Skeleton className="h-8 w-40" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 12 }, (_, i) => (
          <Skeleton key={i} className="h-11 w-20 rounded-full" />
        ))}
      </div>
    </div>
  );
}
