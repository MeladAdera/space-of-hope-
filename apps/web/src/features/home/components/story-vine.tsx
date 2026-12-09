"use client";

import { type RefObject, useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { type Box, buildVine, type Tone, type Vine, type VineInput } from "../vine";

/** Same as Tailwind's md breakpoint: from here the vine runs down the middle. */
const WIDE_QUERY = "(min-width: 48rem)";
/** The vine stops this far (px) above the bottom of the active chapter. */
const TIP_GAP = 40;

const TONE: Record<Tone, string> = {
  ink: "var(--primary)",
  light: "var(--leaf)",
  root: "#3e7a57",
};

const LEAF = "M0 0C0-11 9-20 21-20 21-9 12 0 0 0z";
const BUD = "M0-13C7-6 8 4 0 9-8 4-7-6 0-13z";

interface Measured {
  vine: Vine;
  width: number;
  height: number;
  /** Bottom (px) of each chapter, to know how far the vine has grown. */
  chapterBottoms: number[];
}

/** Reads the positions of the parts marked with [data-vine] inside the story. */
function measure(root: HTMLElement): Measured | null {
  const origin = root.getBoundingClientRect();
  const box = (el: Element): Box => {
    const r = el.getBoundingClientRect();
    return { top: r.top - origin.top, bottom: r.bottom - origin.top, left: r.left - origin.left, right: r.right - origin.left };
  };
  const one = (name: string) => root.querySelector(`[data-vine="${name}"]`);
  const all = (name: string) => [...root.querySelectorAll(`[data-vine="${name}"]`)].map(box);

  const parts = { intro: one("intro"), ending: one("ending"), endingText: one("ending-text"), ground: one("ground"), roots: one("roots") };
  if (Object.values(parts).some((el) => !el)) return null;
  const form = one("form");

  const input: VineInput = {
    width: origin.width,
    height: origin.height,
    wide: window.matchMedia(WIDE_QUERY).matches,
    rtl: getComputedStyle(root).direction === "rtl",
    intro: box(parts.intro!),
    form: form ? box(form) : null,
    cards: all("card"),
    ending: box(parts.ending!),
    endingText: box(parts.endingText!),
    ground: box(parts.ground!),
    roots: box(parts.roots!),
  };

  return {
    vine: buildVine(input),
    width: input.width,
    height: input.height,
    chapterBottoms: [...root.querySelectorAll("[data-chapter]")].map((el) => box(el).bottom),
  };
}

interface Props {
  rootRef: RefObject<HTMLElement | null>;
  /** Index of the chapter on screen: the vine grows down to it. */
  active: number;
}

/** The vine: one drawing over the whole story, from the intro down to the roots. Decorative only. */
export function StoryVine({ rootRef, active }: Props) {
  const reduceMotion = useReducedMotion();
  const [measured, setMeasured] = useState<Measured | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let frame = 0;
    const redraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setMeasured(measure(root)));
    };
    // Redraw when the story changes size: fonts load, cards arrive, the plant form opens, the window resizes.
    const resize = new ResizeObserver(redraw);
    resize.observe(root);
    window.addEventListener("resize", redraw);
    void document.fonts.ready.then(redraw);

    return () => {
      resize.disconnect();
      window.removeEventListener("resize", redraw);
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);

  if (!measured) return null;
  const { vine, width, height, chapterBottoms } = measured;
  const last = active >= chapterBottoms.length - 1;
  // The vine shows down to the chapter on screen. All of it at the end, or with reduced motion.
  const tip = reduceMotion || last ? height : Math.max(0, (chapterBottoms[active] ?? 0) - TIP_GAP);

  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 overflow-visible"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <clipPath id="story-vine-clip">
          <rect className="story-vine-reveal" width={width} style={{ height: tip }} />
        </clipPath>
      </defs>
      <g clipPath="url(#story-vine-clip)" fill="none" strokeLinecap="round">
        {vine.stems.map((stem, i) => (
          <path key={i} d={stem.d} stroke={TONE[stem.tone]} strokeWidth={stem.width} />
        ))}
        {vine.leaves.map((leaf, i) => (
          <path
            key={i}
            d={LEAF}
            fill={TONE[leaf.tone]}
            transform={`translate(${leaf.x} ${leaf.y}) scale(${leaf.side} 1) rotate(${leaf.angle})`}
          />
        ))}
        {vine.buds.map((bud, i) => (
          <path
            key={i}
            d={BUD}
            fill="#e6d9a8"
            stroke={TONE.ink}
            strokeWidth={1.6}
            transform={`translate(${bud.x} ${bud.y}) scale(${bud.side} 1) rotate(${bud.angle})`}
          />
        ))}
      </g>
    </svg>
  );
}
