"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { useReadingLine } from "@/lib/use-reading-line";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useStory } from "../story-context";
import { PLANT_SECTION_ID } from "./plant-section";

// How far (px) the reading line must pass the top of this section for each stage.
const DOME_HEIGHT = 60;
const CURVE_AT = 80;
const BLOOM_AT = 440;

// The crown: 13 small leaves on an arc around the flower.
const CROWN = Array.from({ length: 13 }, (_, k) => {
  const angle = ((-215 + k * (250 / 12)) * Math.PI) / 180;
  const radius = k % 2 ? 46 : 60;
  return {
    k,
    x: Math.round(195 + radius * Math.cos(angle)),
    y: Math.round(478 + radius * Math.sin(angle)),
    rotate: Math.round((angle * 180) / Math.PI + 45),
    color: ["var(--leaf)", "var(--secondary)", "var(--leaf-soft)"][k % 3],
  };
});
/** This crown leaf turns cream when the visitor has just planted one. */
const PLANTED_LEAF = 6;

/** The end of the story: the thread reaches the ground and a tree grows and blooms. */
export function EndingTree() {
  const t = useTranslations("Home.ending");
  const { plantedCity } = useStory();
  const ref = useRef<HTMLElement>(null);
  const { past } = useReadingLine(ref);
  const reduceMotion = useReducedMotion();

  const domeLine = reduceMotion ? DOME_HEIGHT : Math.max(0, Math.min(past, DOME_HEIGHT));
  const curved = reduceMotion || past >= CURVE_AT;
  const bloomed = reduceMotion || past >= BLOOM_AT;

  return (
    <section ref={ref} aria-labelledby="ending-heading" className="relative">
      {/* The dome where the cream page meets the green ending. */}
      <svg viewBox="0 0 390 60" preserveAspectRatio="none" className="block h-15 w-full" aria-hidden>
        <path d="M0 60C120 8 270 8 390 60z" fill="var(--primary)" />
      </svg>
      {/* The thread keeps going down over the dome. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-15 max-w-xl" aria-hidden>
        <div
          className="absolute inset-e-6.5 w-0.5 bg-primary transition-[height] duration-200 ease-linear"
          style={{ height: domeLine }}
        />
      </div>

      <div className="-mt-px bg-primary">
        <div className="relative mx-auto aspect-[390/760] max-h-190 w-full max-w-xl">
          <TreeDrawing curved={curved} bloomed={bloomed} planted={plantedCity !== null} />

          <div className="relative ps-6 pe-14 pt-6 sm:ps-8">
            <h2 id="ending-heading" className="font-heading text-[30px] leading-normal font-medium text-primary-foreground">
              {t("title")}
            </h2>
            <p className="mt-3 font-serif text-lg leading-[1.9] text-secondary/85">{t("body")}</p>
            <a
              href={`#${PLANT_SECTION_ID}`}
              className="mt-7 flex h-13 w-full items-center justify-center rounded-full bg-primary-foreground font-medium text-primary transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
            >
              {t("cta")}
            </a>
          </div>

          {plantedCity && (
            <p
              className="absolute start-6 top-[84%] text-[13px] text-leaf-soft transition-opacity delay-[4.4s] duration-1000"
              style={{ opacity: bloomed ? 1 : 0 }}
            >
              {t("yourLeaf", { city: plantedCity })}
            </p>
          )}
        </div>
      </div>

      <div className="-mt-px bg-soil">
        <div className="mx-auto max-w-xl">
          <Roots grown={bloomed} />
        </div>
      </div>
    </section>
  );
}

interface DrawingProps {
  curved: boolean;
  bloomed: boolean;
  planted: boolean;
}

// The drawings are made for right-to-left (thread on the left), so they flip for left-to-right.
const DRAWING = "ltr:-scale-x-100";

function TreeDrawing({ curved, bloomed, planted }: DrawingProps) {
  return (
    <svg
      viewBox="0 0 390 760"
      preserveAspectRatio="xMinYMin meet"
      className={`absolute inset-0 size-full ${DRAWING}`}
      aria-hidden
    >
      {/* The thread curves down to the middle of the ground. */}
      <DrawnPath
        d="M27 0L27 420C27 640 120 750 195 760"
        length={820}
        drawn={curved}
        stroke="var(--leaf)"
        width={2}
        transition="1.6s ease-in-out"
      />
      {/* Trunk, then branches. */}
      <DrawnPath
        d="M195 760C195 700 191 620 195 520"
        length={260}
        drawn={bloomed}
        stroke="var(--secondary)"
        width={5}
        transition="1s ease-out 1.5s"
      />
      <DrawnPath
        d="M194 610C176 590 160 566 150 540M196 585C214 566 232 548 244 520M194 560C184 540 176 522 172 500"
        length={120}
        drawn={bloomed}
        stroke="var(--secondary)"
        width={2.5}
        transition=".8s ease-out 2.3s"
      />

      {CROWN.map((leaf) => (
        <g
          key={leaf.k}
          style={{
            transform: `translate(${leaf.x}px, ${leaf.y}px) rotate(${leaf.rotate}deg) scale(${bloomed ? 1 : 0})`,
            transition: `transform .7s cubic-bezier(.2,.9,.3,1.35) ${(2.6 + leaf.k * 0.09).toFixed(2)}s`,
          }}
        >
          <path
            d="M0 0C0-11 9-20 21-20 21-9 12 0 0 0z"
            fill={planted && leaf.k === PLANTED_LEAF ? "var(--background)" : leaf.color}
          />
        </g>
      ))}

      {/* The flower opens last. */}
      <g
        style={{
          transform: `translate(195px, 470px) scale(${bloomed ? 1 : 0}) rotate(${bloomed ? 0 : -50}deg)`,
          transition: "transform 1.3s cubic-bezier(.2,.9,.3,1.2) 3.4s",
        }}
      >
        <g fill="var(--background)">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-20" rx="11" ry="20" transform={`rotate(${r})`} />
          ))}
        </g>
        <circle r="9" fill="var(--leaf)" />
      </g>
    </svg>
  );
}

function Roots({ grown }: { grown: boolean }) {
  // ms-auto keeps the roots on the thread side, under the trunk.
  return (
    <svg
      viewBox="0 0 390 110"
      preserveAspectRatio="xMinYMin meet"
      className={`ms-auto block h-auto w-full max-w-[390px] ${DRAWING}`}
      aria-hidden
    >
      <DrawnPath
        d="M195 0C190 30 150 50 90 70M195 0C200 35 250 55 320 75M195 0C195 40 180 80 170 105M195 0C200 30 225 60 235 100M195 0C175 20 120 30 40 40M195 0C215 20 280 28 360 36"
        length={320}
        drawn={grown}
        stroke="#3e7a57"
        width={1.6}
        transition="2.2s ease-out 4s"
      />
    </svg>
  );
}

interface DrawnPathProps {
  d: string;
  /** About the path's length, so the dash trick can hide all of it. */
  length: number;
  drawn: boolean;
  stroke: string;
  width: number;
  transition: string;
}

/** A path that "draws itself" by moving its dash offset. */
function DrawnPath({ d, length, drawn, stroke, width, transition }: DrawnPathProps) {
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      style={{
        strokeDasharray: length,
        strokeDashoffset: drawn ? 0 : length,
        transition: `stroke-dashoffset ${transition}`,
      }}
    />
  );
}
