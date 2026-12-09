"use client";

import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { useOptionalStory } from "../story-context";

/**
 * One chapter of the home story: at least one full screen, the page snaps to its top.
 * [data-in] is set by React once the chapter has arrived (it starts the rise-in, see story.css).
 * Never during hydration: a chapter that streams in late (Suspense) may already count as arrived,
 * but the server HTML has no [data-in], so it is added one render later.
 */
export function Chapter({ name, className, ...props }: React.ComponentProps<"section"> & { name: string }) {
  const story = useOptionalStory();
  const hydrated = useHydrated();
  return (
    <section
      data-chapter={name}
      data-in={(hydrated && story?.reached.has(name)) || undefined}
      className={cn("relative flex min-h-svh flex-col justify-center py-16", className)}
      {...props}
    />
  );
}
