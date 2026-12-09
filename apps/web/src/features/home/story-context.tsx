"use client";

import { createContext, use, useState } from "react";

interface Story {
  /** The city the visitor just planted a leaf in, or null. Their leaf then shows on the thread and the tree. */
  plantedCity: string | null;
  setPlantedCity: (city: string) => void;
}

const StoryContext = createContext<Story | null>(null);

/** Shared state for the home page story (thread, plant form, ending tree). */
export function StoryProvider({ children }: { children: React.ReactNode }) {
  const [plantedCity, setPlantedCity] = useState<string | null>(null);
  return <StoryContext value={{ plantedCity, setPlantedCity }}>{children}</StoryContext>;
}

export function useStory() {
  const story = use(StoryContext);
  if (!story) throw new Error("useStory must be used inside <StoryProvider>");
  return story;
}
