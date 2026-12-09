"use client";

import { type RefObject, useEffect, useState } from "react";

/** The "reading line" sits at 72% of the screen height: things grow when it passes them. */
const LINE = 0.72;

export interface ReadingLine {
  /** How far (px) the reading line is below the element's top. Negative = not reached yet. */
  past: number;
  /** The element's height (px). */
  height: number;
}

/** Tracks the reading line against an element, once per animation frame while scrolling. */
export function useReadingLine(ref: RefObject<HTMLElement | null>): ReadingLine {
  const [state, setState] = useState<ReadingLine>({ past: -Infinity, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      setState({ past: window.innerHeight * LINE - rect.top, height: rect.height });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // The element grows when fonts load or the plant form opens.
    const resize = new ResizeObserver(schedule);
    resize.observe(el);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref]);

  return state;
}
