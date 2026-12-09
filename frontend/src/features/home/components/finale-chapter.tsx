"use client";

import { useTranslations } from "next-intl";
import { useStory } from "../story-context";
import { BloomTree, BLOOM_TIMING } from "./bloom-tree";
import { Chapter, rise } from "./chapter";
import { PLANT_CHAPTER_ID } from "./plant-chapter";

/**
 * Chapter 5, the end of the story: the vine enters the dark ending, wraps around the text,
 * reaches the ground, and the tree blooms. Roots spread under it, above the footer.
 */
export function FinaleChapter() {
  const t = useTranslations("Home.ending");
  const { plantedCity, finaleReached } = useStory();

  return (
    <Chapter name="finale" aria-labelledby="ending-heading" className="justify-start py-0">
      {/* The dome where the cream page meets the green ending. */}
      <svg viewBox="0 0 390 60" preserveAspectRatio="none" className="block h-15 w-full" aria-hidden>
        <path d="M0 60C120 8 270 8 390 60z" fill="var(--primary)" />
      </svg>

      <div data-vine="ending" className="-mt-px flex flex-1 flex-col bg-primary pt-14 md:pt-20">
        <div
          data-vine="ending-text"
          className="mx-auto w-full max-w-xl ps-6 pe-14 sm:ps-8 md:max-w-lg md:px-0 md:text-center"
          {...rise(0)}
        >
          <h2 id="ending-heading" className="font-heading text-[30px] leading-normal font-medium text-primary-foreground md:text-[44px]">
            {t("title")}
          </h2>
          <p className="mt-3 font-serif text-lg leading-[1.9] text-secondary/85">{t("body")}</p>
          <a
            href={`#${PLANT_CHAPTER_ID}`}
            className="mt-7 flex h-13 w-full items-center justify-center rounded-full bg-primary-foreground font-medium text-primary transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none md:mx-auto md:max-w-xs"
          >
            {t("cta")}
          </a>
        </div>

        {/* The ground: the vine ends at its bottom middle, where the tree stands. */}
        <div data-vine="ground" className="relative min-h-64 flex-1">
          <BloomTree
            bloomed={finaleReached}
            planted={plantedCity !== null}
            className="absolute bottom-0 left-1/2 aspect-[180/372] h-[min(100%,26rem)] -translate-x-1/2"
          />
          {plantedCity && (
            <p
              className="absolute start-6 bottom-6 text-[13px] text-leaf-soft transition-opacity duration-1000 sm:start-8"
              style={{ opacity: finaleReached ? 1 : 0, transitionDelay: `${BLOOM_TIMING.flower + 1}s` }}
            >
              {t("yourLeaf", { city: plantedCity })}
            </p>
          )}
        </div>
      </div>

      {/* Dark soil: the vine draws the roots here. */}
      <div data-vine="roots" className="-mt-px h-24 bg-soil" />
    </Chapter>
  );
}
