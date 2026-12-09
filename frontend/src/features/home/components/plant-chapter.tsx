"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { useStory } from "../story-context";
import { Chapter, ChapterColumns, ChapterHeading, rise } from "./chapter";
import { CityMap } from "./city-map";

export const PLANT_CHAPTER_ID = "plant";

/** City names come already localized from the server, so this stays a simple client list. */
export interface CityOption {
  slug: string;
  name: string;
}

/**
 * Chapter 3: pick your city on the map (the only city picker on the page), then write your leaf.
 * Desktop and tablet show the form from the start; it waits for a city before it sends.
 * Phones show a hint first, and the form once a city is picked.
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

        {/* The vine sends a bud to this card. */}
        <div data-vine="form" className="md:col-start-1 md:row-start-2 md:self-start" {...rise(2)}>
          {!selected && (
            <div className="flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-input bg-card/60 p-6 text-center text-[15px] text-muted-foreground md:hidden">
              <MapPin className="size-6 text-leaf" aria-hidden />
              {t("pickHint")}
            </div>
          )}
          {/* No key on purpose: changing the city keeps what was already written. */}
          <div className={selected ? "animate-in duration-500 fade-in slide-in-from-bottom-2" : "max-md:hidden"}>
            <PlantLeafForm
              citySlug={selected?.slug ?? null}
              cityName={selected?.name ?? null}
              onPlanted={() => selected && setPlantedCity(selected.name)}
            />
          </div>
        </div>
      </ChapterColumns>
    </Chapter>
  );
}
