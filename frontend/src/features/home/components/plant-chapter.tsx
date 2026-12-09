"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { CityOption } from "@/features/cities/city-option";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { useStory } from "../story-context";
import { Chapter, ChapterColumns, ChapterHeading, rise } from "./chapter";
import { CityMap } from "./city-map";

export const PLANT_CHAPTER_ID = "plant";

/**
 * Chapter 3: pick your city, then write your leaf.
 * The map and the form's «مدينتك» field are two ways to pick the same city: each one follows the other.
 * The form shows on every size from the start.
 */
export function PlantChapter({ cities }: { cities: CityOption[] }) {
  const t = useTranslations("Home.plant");
  const { setPlantedCity } = useStory();
  const [selected, setSelected] = useState<CityOption | null>(null);

  return (
    <Chapter name="plant" id={PLANT_CHAPTER_ID} aria-labelledby="plant-heading" className="lg:py-12">
      {/*
        Phone: title → map → form.
        Tablet and desktop: the form on the start side (next to the vine's bud); the title and the map on the
        end side. On desktop the map also grows out toward the page edge, so the chapter fits one screen and
        the map is not dwarfed by the form.
      */}
      <ChapterColumns className="items-start gap-y-6 md:grid-rows-[auto_auto] md:content-center md:gap-y-6">
        <div className="md:col-start-2 md:row-start-1 md:self-end" {...rise(0)}>
          <ChapterHeading id="plant-heading" eyebrow={t("eyebrow")} title={t("title")} />
          <p className="mt-2 text-[15px] text-muted-foreground">{t("mapHint")}</p>
        </div>

        {/* Width capped by the screen height too (the map is ~0.9 as tall as wide), so a short laptop still fits. */}
        <div
          className="md:col-start-2 md:row-start-2 lg:-me-24 lg:max-w-[calc((100svh-15rem)*1.1)] xl:-me-32"
          {...rise(1)}
        >
          <CityMap cities={cities} selected={selected} onSelect={setSelected} />
        </div>

        {/* The vine sends a bud to this card. No key on the form: changing the city keeps what was written. */}
        <div data-vine="form" className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center" {...rise(2)}>
          <PlantLeafForm
            cities={cities}
            citySlug={selected?.slug ?? null}
            onCityChange={setSelected}
            cityHint={t("formCityHint")}
            linkToCity
            onPlanted={(city) => setPlantedCity(city.name)}
          />
        </div>
      </ChapterColumns>
    </Chapter>
  );
}
