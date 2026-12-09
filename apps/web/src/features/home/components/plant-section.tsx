"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { useStory } from "../story-context";
import { SectionHeading, StorySection } from "./section";
import { ThreadLeaf } from "./story-thread";

export const PLANT_SECTION_ID = "plant";

/** City names come already localized from the server, so this stays a simple client list. */
export interface CityOption {
  slug: string;
  name: string;
}

export function PlantSection({ cities }: { cities: CityOption[] }) {
  const t = useTranslations("Home.plant");
  const { plantedCity, setPlantedCity } = useStory();
  const [selected, setSelected] = useState<CityOption | null>(null);

  return (
    <StorySection id={PLANT_SECTION_ID} aria-labelledby="plant-heading" className="scroll-mt-4">
      <ThreadLeaf top={120} variant="mine" side="inside" when={plantedCity !== null} />
      <SectionHeading id="plant-heading" eyebrow={t("eyebrow")} title={t("title")} />

      <div role="group" aria-label={t("citiesLabel")} className="mt-5 flex flex-wrap gap-2">
        {cities.map((city) => (
          <button
            key={city.slug}
            type="button"
            aria-pressed={selected?.slug === city.slug}
            onClick={() => setSelected(city)}
            className="min-h-11 rounded-full border border-input bg-card px-3.5 text-[15px] transition-colors duration-300 hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {city.name}
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-7 animate-in duration-500 fade-in slide-in-from-bottom-2">
          {/* key: a new city starts a fresh form. */}
          <PlantLeafForm
            key={selected.slug}
            citySlug={selected.slug}
            cityName={selected.name}
            onPlanted={() => setPlantedCity(selected.name)}
          />
        </div>
      )}
    </StorySection>
  );
}
