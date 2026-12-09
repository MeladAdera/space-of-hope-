"use client";

import { Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import type { CityOption } from "@/features/cities/city-option";
import { LeafVeins } from "@/features/leaves/components/leaf-veins";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { LEAF_SHAPE, LEAF_SURFACE } from "@/features/leaves/leaf-look";
import { cn } from "@/lib/utils";
import { useStory } from "../story-context";
import { Chapter, ChapterColumns, ChapterHeading, rise } from "./chapter";
import { CityMap } from "./city-map";

export const PLANT_CHAPTER_ID = "plant";

/**
 * Chapter 3: pick your city, then write your leaf.
 * The map and the form's «مدينتك» field are two ways to pick the same city: each one follows the other.
 * Tablet and desktop: the form shows beside the map from the start.
 * Phones: the form would make the chapter crowded, so a small paper leaf (the same look as the form) invites
 * the visitor, and its button opens the form in a bottom sheet.
 * Tapping a city on the phone map opens it too, set to that city.
 */
export function PlantChapter({ cities }: { cities: CityOption[] }) {
  const t = useTranslations("Home.plant");
  const { setPlantedCity } = useStory();
  const tForm = useTranslations("PlantForm");
  const [selected, setSelected] = useState<CityOption | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  function pickOnMap(city: CityOption) {
    setSelected(city);
    // Phones only (no form beside the map there): picking a city means "I want to write".
    if (!window.matchMedia("(min-width: 48rem)").matches) setSheetOpen(true);
  }

  const form = (variant: "leaf" | "plain") => (
    <PlantLeafForm
      cities={cities}
      citySlug={selected?.slug ?? null}
      onCityChange={setSelected}
      cityHint={variant === "leaf" ? t("formCityHint") : undefined}
      linkToCity
      onPlanted={(city) => setPlantedCity(city.name)}
      variant={variant}
    />
  );

  return (
    <Chapter name="plant" id={PLANT_CHAPTER_ID} aria-labelledby="plant-heading" className="lg:py-12">
      {/*
        Phone: title → map → a button that opens the form in a sheet.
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
          <CityMap cities={cities} selected={selected} onSelect={pickOnMap} />
        </div>

        {/* The vine sends a bud to this card. No key on the form: changing the city keeps what was written. */}
        <div data-vine="form" className="md:col-start-1 md:row-span-2 md:row-start-1 md:self-center" {...rise(2)}>
          {/* Phone: a small paper leaf that leads to the form. */}
          <div
            className={cn(
              "relative isolate flex flex-col items-center gap-2 overflow-hidden px-5 py-6 text-center md:hidden",
              LEAF_SHAPE,
              LEAF_SURFACE.wish,
            )}
          >
            <LeafVeins />
            <span className="relative grid size-12 place-items-center rounded-full bg-card text-primary shadow-sm">
              <Sprout className="size-6" aria-hidden />
            </span>
            <p className="relative font-heading text-xl font-medium text-foreground">
              {selected ? tForm("title", { city: selected.name }) : tForm("titleNoCity")}
            </p>
            <p className="relative max-w-64 text-sm text-muted-foreground">{t("phoneInvite")}</p>
            <Button size="lg" onClick={() => setSheetOpen(true)} className="relative mt-2 h-11 rounded-full px-6">
              {t("phoneOpen")}
            </Button>
          </div>
          <div className="hidden md:block">{form("leaf")}</div>
        </div>
      </ChapterColumns>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title={tForm("titleNoCity")} titleHidden>
        {form("plain")}
      </Sheet>
    </Chapter>
  );
}
