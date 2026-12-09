"use client";

import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { StoryContext } from "../story-context";
import { useChapters } from "../use-chapters";
import { StoryVine } from "./story-vine";
import "../story.css";

/**
 * The home page story: full-screen chapters that the page moves through one at a time,
 * with the vine growing down through them. See docs/home.md.
 */
export function HomeStory({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { active, count, reached, ready } = useChapters(ref, reduceMotion);
  const [plantedCity, setPlantedCity] = useState<string | null>(null);

  const finaleReached = reduceMotion || (count > 0 && active === count - 1);
  const story = useMemo(
    () => ({ plantedCity, setPlantedCity, finaleReached, reached }),
    [plantedCity, finaleReached, reached],
  );

  return (
    <StoryContext value={story}>
      {/* data-ready: the script runs, so CSS may hide the parts that have not risen yet (see story.css). */}
      <div ref={ref} data-story data-ready={ready || undefined} className="relative overflow-x-clip">
        {children}
        <StoryVine rootRef={ref} active={active} />
      </div>
    </StoryContext>
  );
}
