import { ArrowRight, Heart, TreeDeciduous } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import { LeafVeins } from "@/features/leaves/components/leaf-veins";
import { LEAF_SHAPE, LEAF_SURFACE } from "@/features/leaves/leaf-look";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { getFeaturedLeaves } from "../data";
import { Chapter, ChapterColumns, ChapterHeading, rise } from "./chapter";

/**
 * Chapter 4: three leaves from three cities, as paper leaves (the same look as the plant form).
 * Each card shows the kind, the words, the writer's name if any, the «أنا كمان» count, and a pill to its city's tree.
 * (Every city is reachable from the map in chapter 3, so there is no city list here.)
 * Phone: title, then the cards. Tablet and desktop: title, then the cards in a row of three.
 */
export async function FeaturedChapter() {
  const [leaves, locale, t] = await Promise.all([getFeaturedLeaves(), getLocale(), getTranslations()]);

  return (
    <Chapter name="featured" aria-labelledby="featured-heading">
      <ChapterColumns className="items-end">
        <div {...rise(0)}>
          <ChapterHeading id="featured-heading" eyebrow={t("Home.featured.eyebrow")} title={t("Home.featured.title")} />
          <p className="mt-2 max-w-md text-[15px] text-muted-foreground">{t("Home.featured.lead")}</p>
        </div>

        {leaves.length > 0 && (
          // The vine forks above this row: one branch to the top of each card.
          <ul className="grid gap-3 md:col-span-2 md:mt-20 md:grid-cols-3 md:gap-6 lg:gap-10">
            {leaves.map((leaf, i) => (
              <li key={leaf.id} data-vine="card" {...rise(1 + i)}>
                <article
                  className={cn(
                    "relative isolate flex h-full flex-col overflow-hidden px-5 pt-5 pb-4 md:px-6 md:pt-6 lg:min-h-64",
                    LEAF_SHAPE,
                    LEAF_SURFACE[leaf.kind],
                  )}
                >
                  <LeafVeins />
                  <div className="relative flex items-center gap-2">
                    <span className="grid size-9 place-items-center rounded-full bg-card shadow-sm">
                      <KindIcon kind={leaf.kind} className="size-6" />
                    </span>
                    <LeafKindLabel kind={leaf.kind} />
                  </div>
                  <p dir="auto" className="relative mt-3 flex-1 font-serif text-[17px] leading-[1.8] text-card-foreground lg:text-lg">
                    «{leaf.body}»
                  </p>
                  {(leaf.displayName || leaf.meTooCount > 0) && (
                    <p className="relative mt-2 flex items-center gap-3 text-[13px] text-muted-foreground">
                      {leaf.displayName && <span>— <bdi>{leaf.displayName}</bdi></span>}
                      {leaf.meTooCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Heart className="size-3.5 fill-current text-better" aria-hidden />
                          {t("Home.featured.meToo", { count: leaf.meTooCount })}
                        </span>
                      )}
                    </p>
                  )}
                  <footer className="relative mt-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-muted-foreground">
                    <Link
                      href={`/${leaf.city.slug}`}
                      className="group inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-card px-3 font-medium text-secondary-foreground shadow-sm transition-colors duration-300 hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <TreeDeciduous className="size-4 text-leaf transition-colors group-hover:text-primary-foreground" aria-hidden />
                      {t("Home.featured.cityTree", { city: localized(leaf.city.name, locale) })}
                      {/* Points forward (left in Arabic) and steps forward on hover. */}
                      <ArrowRight
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                    {leaf.isExample && <Badge variant="secondary" className="bg-card/70">{t("Common.example")}</Badge>}
                  </footer>
                </article>
              </li>
            ))}
          </ul>
        )}
      </ChapterColumns>
    </Chapter>
  );
}
