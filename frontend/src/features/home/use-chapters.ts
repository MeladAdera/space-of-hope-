"use client";

import { type RefObject, useEffect, useState } from "react";

/** A chapter is "active" once its top passes this line (50% of the screen height). */
const ACTIVE_LINE = 0.5;
/** After one wheel step, how long (ms) to ignore the wheel while the page moves. */
const STEP_LOCK_MS = 900;
/** Trackpads keep sending events after a swipe: the lock lasts until they pause this long (ms). */
const GESTURE_GAP_MS = 180;

export interface Chapters {
  /** Index of the chapter on screen. */
  active: number;
  /** How many chapters the story has. */
  count: number;
  /** Names of the chapters that have arrived (once in, a chapter stays in). They get [data-in]. */
  reached: ReadonlySet<string>;
  /** The script runs: CSS may now hide the parts that have not risen yet. */
  ready: boolean;
}

const START: Chapters = { active: 0, count: 0, reached: new Set(), ready: false };

function getChapters(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
}

function activeIndex(chapters: HTMLElement[]) {
  let current = 0;
  chapters.forEach((chapter, i) => {
    if (chapter.getBoundingClientRect().top <= window.innerHeight * ACTIVE_LINE) current = i;
  });
  return current;
}

/**
 * Runs the chapters of the home story:
 * - tracks which chapter is on screen, and which chapters have arrived (React then sets [data-in],
 *   which starts their rise-in animation; the DOM is never changed here, so hydration stays clean);
 * - turns one wheel gesture into one chapter step (CSS snap handles keys, touch and the scrollbar).
 */
export function useChapters(rootRef: RefObject<HTMLElement | null>, reduceMotion: boolean): Chapters {
  const [state, setState] = useState<Chapters>(START);

  // Track the active chapter.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const chapters = getChapters(root);
      const active = activeIndex(chapters);
      // With reduced motion every chapter is in from the start.
      const arrived = chapters.filter((_, i) => reduceMotion || i <= active).map((c) => c.dataset.chapter ?? "");
      setState((s) => {
        const grows = arrived.some((name) => !s.reached.has(name));
        if (s.ready && !grows && s.active === active && s.count === chapters.length) return s;
        return {
          active,
          count: chapters.length,
          reached: grows ? new Set([...s.reached, ...arrived]) : s.reached,
          ready: true,
        };
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Chapters arrive late (Suspense) and grow (the plant form opens).
    const resize = new ResizeObserver(schedule);
    resize.observe(root);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rootRef, reduceMotion]);

  // One wheel gesture = one chapter.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduceMotion) return;

    let lockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (event.ctrlKey || sideways || Math.abs(event.deltaY) < 2) return;
      // Let boxes with their own scroll (the textarea) scroll.
      if (event.target instanceof Element && event.target.closest("textarea")) return;

      const now = performance.now();
      if (now < lockedUntil) {
        event.preventDefault();
        lockedUntil = Math.max(lockedUntil, now + GESTURE_GAP_MS);
        return;
      }

      const chapters = getChapters(root);
      const index = activeIndex(chapters);
      const direction = Math.sign(event.deltaY);
      const rect = chapters[index].getBoundingClientRect();
      // A chapter taller than the screen scrolls normally until its edge shows.
      // The first and last chapters too, toward the header and the footer.
      if (direction > 0 && (index === chapters.length - 1 || rect.bottom > window.innerHeight + 2)) return;
      if (direction < 0 && (index === 0 || rect.top < -2)) return;

      event.preventDefault();
      lockedUntil = now + STEP_LOCK_MS;
      chapters[index + direction].scrollIntoView({ behavior: "smooth", block: "start" });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [rootRef, reduceMotion]);

  return state;
}
