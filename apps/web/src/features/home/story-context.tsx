"use client";

import { createContext, use } from "react";

export interface Story {
  /** The city the visitor just planted a leaf in, or null. Their leaf then shows on the tree. */
  plantedCity: string | null;
  setPlantedCity: (city: string) => void;
  /** True once the last chapter (the finale) is on screen: the tree blooms. */
  finaleReached: boolean;
  /** Names of the chapters that have arrived. <Chapter> reads it to set [data-in]. */
  reached: ReadonlySet<string>;
}

export const StoryContext = createContext<Story | null>(null);

/** The story state, or null outside the home story (a <Chapter> can render anywhere). */
export function useOptionalStory() {
  return use(StoryContext);
}

/** Shared state of the home story. Provided by <HomeStory>. */
export function useStory() {
  const story = use(StoryContext);
  if (!story) throw new Error("useStory must be used inside <HomeStory>");
  return story;
}
