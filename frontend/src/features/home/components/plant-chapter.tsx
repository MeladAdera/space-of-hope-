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
    <Chapter name="plant" id={PLANT_CHAPTER_ID} aria-labelledby="plant-heading">
      {/*
        Phone: title → map → form.
        Tablet and desktop: title and form on the start side, the map on the end side.
      */}
      <ChapterColumns className="items-start gap-y-6 md:grid-rows-[auto_1fr] md:items-center md:gap-y-7">
        <div className="md:col-start-1 md:row-start-1 md:self-end" {...rise(0)}>
          <ChapterHeading id="plant-heading" eyebrow={t("eyebrow")} title={t("title")} />
          <p className="mt-2 text-[15px] text-muted-foreground">{t("mapHint")}</p>
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1" {...rise(1)}>
          <CityMap cities={cities} selected={selected} onSelect={setSelected} />
        </div>

        {/* The vine sends a bud to this card. No key on the form: changing the city keeps what was written. */}
        <div data-vine="form" className="md:col-start-1 md:row-start-2 md:self-start" {...rise(2)}>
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
