"use client";

import { useTranslations } from "next-intl";
import { LABEL_ON_RIGHT } from "@/features/cities/places";
import { cn } from "@/lib/utils";
import { CITY_POINTS, DOT_R, DOTS, MAP_H, MAP_W, nearestCity, WAVE_MS_PER_UNIT, WAVE_RADIUS } from "../syria-map";
import type { CityOption } from "@/features/cities/city-option";

interface Props {
  cities: CityOption[];
  selected: CityOption | null;
  onSelect: (city: CityOption) => void;
}

/**
 * Syria drawn with small dots; each city at its real place. Pick a city and
 * the dots around it turn green in a wave. This map is the only city picker on the page.
 * - Mouse and keyboard: each city is a button.
 * - Touch: the cities are too close for a button each, so a tap anywhere picks the nearest city.
 */
export function CityMap({ cities, selected, onSelect }: Props) {
  const t = useTranslations("Home.plant");
  const onMap = cities.filter((city) => city.slug in CITY_POINTS);
  const offMap = cities.filter((city) => !(city.slug in CITY_POINTS));
  const center = selected ? CITY_POINTS[selected.slug] : undefined;

  // A click that misses every button (all taps on phones, where the buttons let taps through).
  function pickNearest(event: React.MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const point = {
      x: ((event.clientX - box.left) / box.width) * MAP_W,
      y: ((event.clientY - box.top) / box.height) * MAP_H,
    };
    const slug = nearestCity(point, onMap.map((city) => city.slug));
    const city = onMap.find((c) => c.slug === slug);
    if (city) onSelect(city);
  }

  return (
    // Room on the left (west) for the coastal city names, which sit outside the shape.
    // Desktop has room around the map already.
    <div role="group" aria-label={t("citiesLabel")} className="pl-10 md:pl-16 lg:pl-0">
      {/* Keyboard users have the city buttons, so this click handler needs no key handler. */}
      <div
        onClick={pickNearest}
        className="relative w-full max-md:cursor-pointer"
        style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
      >
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 size-full" aria-hidden>
          {DOTS.map((dot) => {
            const distance = center ? Math.hypot(dot.x - center.x, dot.y - center.y) : Infinity;
            const lit = distance < WAVE_RADIUS;
            return (
              <circle
                key={`${dot.x},${dot.y}`}
                cx={dot.x}
                cy={dot.y}
                r={DOT_R}
                className="map-dot"
                data-lit={lit || undefined}
                // The wave: nearer dots turn green first. The sweep: dots appear from east to west on arrival.
                style={
                  {
                    "--wave": lit ? `${Math.round(distance * WAVE_MS_PER_UNIT)}ms` : "0ms",
                    "--sweep": `${Math.round(MAP_W - dot.x)}ms`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </svg>

        {onMap.map((city) => {
          const { x, y } = CITY_POINTS[city.slug];
          const pressed = selected?.slug === city.slug;
          return (
            <button
              key={city.slug}
              type="button"
              aria-pressed={pressed}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(city);
              }}
              // A 32px hit area centred on the city's place. Phones let taps through to pickNearest.
              className="group absolute size-8 -translate-1/2 rounded-full max-md:pointer-events-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              style={{ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` }}
            >
              <span
                className={cn(
                  "absolute inset-0 m-auto size-2.5 rounded-full bg-primary transition-all duration-300 group-hover:size-3.5",
                  pressed && "size-3.5 ring-4 ring-primary/20",
                )}
                aria-hidden
              />
              <span
                className={cn(
                  "absolute top-1/2 -translate-y-1/2 text-[11px] font-medium whitespace-nowrap sm:text-[13px] md:text-[15px] text-card-foreground [text-shadow:0_0_6px_var(--background),0_0_3px_var(--background)] lg:text-base",
                  LABEL_ON_RIGHT.has(city.slug) ? "left-[calc(100%-6px)]" : "right-[calc(100%-6px)]",
                  pressed && "font-bold text-primary",
                )}
              >
                {city.name}
              </span>
            </button>
          );
        })}
      </div>

      {offMap.length > 0 && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {offMap.map((city) => (
            <button
              key={city.slug}
              type="button"
              aria-pressed={selected?.slug === city.slug}
              onClick={() => onSelect(city)}
              className="min-h-11 rounded-full border border-input bg-card px-3.5 text-[15px] aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {city.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
