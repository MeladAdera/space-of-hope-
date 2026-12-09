import { ArrowRight, TreeDeciduous } from "lucide-react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import { localized } from "@/lib/localized";
import { getFeaturedLeaves } from "../data";
import { Chapter, ChapterColumns, ChapterHeading, rise } from "./chapter";

/**
 * Chapter 4: three leaves from three cities. Each card ends with a small pill to its city's tree.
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
        </div>

        {leaves.length > 0 && (
          // The vine forks above this row: one branch to the top of each card.
          <ul className="grid gap-3 md:col-span-2 md:mt-20 md:grid-cols-3 md:gap-6 lg:gap-10">
            {leaves.map((leaf, i) => (
              <li key={leaf.id} data-vine="card" {...rise(1 + i)}>
                <article className="flex h-full flex-col rounded-lg border bg-card px-4 pt-4 pb-3 md:px-5 md:pt-5">
                  <LeafKindLabel kind={leaf.kind} className="text-xs font-medium" />
                  <p className="mt-1.5 flex-1 font-serif text-[17px] leading-[1.8] text-card-foreground">«{leaf.body}»</p>
                  <footer className="mt-2.5 flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                    <Link
                      href={`/${leaf.city.slug}`}
                      className="group inline-flex min-h-9 items-center gap-1.5 rounded-full bg-secondary px-3 font-medium text-secondary-foreground transition-colors duration-300 hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <TreeDeciduous className="size-4 text-leaf transition-colors group-hover:text-primary-foreground" aria-hidden />
                      {t("Home.featured.cityTree", { city: localized(leaf.city.name, locale) })}
                      {/* Points forward (left in Arabic) and steps forward on hover. */}
                      <ArrowRight
                        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                    {leaf.isExample && <Badge variant="secondary">{t("Common.example")}</Badge>}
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
