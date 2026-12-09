import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import { localized } from "@/lib/localized";
import { getFeaturedLeaves } from "../data";
import type { CityOption } from "./plant-section";
import { SectionHeading, StorySection } from "./section";
import { ThreadLeaf } from "./story-thread";

export async function FeaturedLeaves({ cities }: { cities: CityOption[] }) {
  const [leaves, locale, t] = await Promise.all([getFeaturedLeaves(), getLocale(), getTranslations()]);

  return (
    <StorySection aria-labelledby="featured-heading">
      <ThreadLeaf top={110} variant="outline" side="outside" />
      <SectionHeading id="featured-heading" eyebrow={t("Home.featured.eyebrow")} title={t("Home.featured.title")} />

      {leaves.length > 0 && (
        <ul className="mt-5 space-y-3">
          {leaves.map((leaf, i) => (
            <Reveal as="li" key={leaf.id} delay={i * 0.12}>
              <article className="rounded-lg border bg-card px-4 pt-4 pb-3">
                <LeafKindLabel kind={leaf.kind} className="text-xs font-medium" />
                <p className="mt-1.5 font-serif text-[17px] leading-[1.8] text-card-foreground">«{leaf.body}»</p>
                <footer className="mt-2.5 flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
                  <Link href={`/${leaf.city.slug}`} className="underline underline-offset-4 hover:text-foreground">
                    {localized(leaf.city.name, locale)}
                  </Link>
                  {leaf.isExample && <Badge variant="secondary">{t("Common.example")}</Badge>}
                </footer>
              </article>
            </Reveal>
          ))}
        </ul>
      )}

      <nav aria-labelledby="all-cities-heading" className="mt-8">
        <h3 id="all-cities-heading" className="text-sm font-medium">
          {t("Home.featured.allCities")}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
          {cities.map((city) => (
            <li key={city.slug}>
              <Link
                href={`/${city.slug}`}
                className="underline decoration-leaf underline-offset-[5px] hover:decoration-2"
              >
                {city.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </StorySection>
  );
}
