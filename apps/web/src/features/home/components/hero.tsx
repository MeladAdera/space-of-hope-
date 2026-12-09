"use client";

import { ChevronDown, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { Chapter } from "./chapter";
import { HeroCollage } from "./hero-collage";
import detail from "../images/detail.jpg";
import mid from "../images/mid.jpg";
import wide from "../images/wide.jpg";

// Temporary photos. Order: a close detail, then closer to the landmark, then the wide view.
const PHOTOS: { key: "detail" | "mid" | "wide"; src: StaticImageData; position: string }[] = [
  { key: "detail", src: detail, position: "50% 50%" },
  { key: "mid", src: mid, position: "40% 40%" },
  { key: "wide", src: wide, position: "62% 50%" },
];
const INTERVAL_MS = 5500;

export function Hero() {
  const t = useTranslations("Home.hero");
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Start the slow zoom one frame after the first paint, so it animates.
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (reduceMotion || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % PHOTOS.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [reduceMotion, paused]);

  const current = PHOTOS[index];

  return (
    <Chapter
      name="hero"
      aria-labelledby="hero-heading"
      className="min-h-[calc(100svh-4rem)] justify-start py-0 md:justify-center md:py-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col md:grid md:flex-none md:grid-cols-[1fr_1.2fr] md:items-center md:gap-x-12 md:px-8 lg:grid-cols-[1.4fr_1fr] lg:gap-x-16">
        {/* Desktop: the photos as a pinned collage on the reading side, the text beside it. */}
        <HeroCollage className="hidden lg:block" />

        {/* Phones and tablets: one photo frame (a paper mat around a slideshow). On top on phones; on tablet it
            takes the wider column (no vine in the hero, so the middle gap can be narrow). */}
        <div className="relative mx-4 mt-1 h-[min(500px,60svh)] rounded-[20px] border bg-card p-2.5 shadow-[0_40px_70px_-40px_rgb(18_75_49/0.45)] sm:mx-6 md:order-last md:mx-0 md:h-[min(760px,80svh)] lg:hidden">
          <div className="relative size-full overflow-hidden rounded-[13px] bg-sage">
            {PHOTOS.map((photo, i) => {
              const active = i === index;
              return (
                <Image
                  key={photo.key}
                  src={photo.src}
                  alt={active ? t(`photos.${photo.key}.alt`) : ""}
                  aria-hidden={!active}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  placeholder="blur"
                  className={cn(
                    "object-cover",
                    // Fade in while slowly moving back (zoom out). Once faded out, reset the zoom for next time.
                    active
                      ? "opacity-100 transition-[opacity,scale] duration-[1.2s,6.5s] ease-[ease,cubic-bezier(.2,.6,.3,1)]"
                      : "opacity-0 transition-[opacity,scale] delay-[0s,1.2s] duration-[1.2s,0s]",
                    active && started && !reduceMotion ? "scale-100" : "scale-114",
                  )}
                  style={{ objectPosition: photo.position }}
                />
              );
            })}

            {/* Shade at the top and bottom, so the labels read well on any photo. */}
            <div
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-soil/60 via-transparent via-40% to-soil/30"
            />

            {/* Which part of the story this photo is: from close up → the whole view. */}
            <p className="absolute start-3.5 top-3.5 flex items-center gap-2 rounded-full bg-soil/55 px-3 py-1.5 text-xs text-primary-foreground backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-leaf" aria-hidden />
              {t(`photos.${current.key}.step`)}
            </p>

            <p aria-live="polite" className="absolute start-4 end-18 bottom-4 text-primary-foreground">
              <span className="block text-[11px] opacity-80">{t(`photos.${current.key}.place`)}</span>
              <span className="font-serif text-lg font-medium md:text-xl">{t(`photos.${current.key}.caption`)}</span>
            </p>

            {!reduceMotion && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? t("play") : t("pause")}
                className="absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-soil/55 text-primary-foreground backdrop-blur-sm transition-colors hover:bg-soil/75 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
              >
                {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
              </button>
            )}
          </div>
        </div>

        {/* The hero is on screen at load, so it uses a CSS entrance (not the chapter rise-in). */}
        <div className="flex flex-1 animate-in flex-col px-6 pt-6 duration-1400 fill-mode-both delay-1000 fade-in slide-in-from-bottom-2 sm:px-8 md:flex-none md:p-0">
          <p className="mb-2 text-sm text-muted-foreground">{t("eyebrow")}</p>
          <h1 id="hero-heading" className="font-heading text-[30px] leading-normal font-medium sm:text-4xl lg:text-6xl lg:leading-snug">
            {t.rich("title", {
              mark: (chunks) => <mark className="rounded bg-secondary px-1.5 text-inherit">{chunks}</mark>,
            })}
          </h1>
          <p className="mt-2.5 font-serif text-[19px] leading-relaxed text-card-foreground lg:text-2xl">{t("question")}</p>

          <p className="mt-auto flex items-center gap-2 py-6 text-[13px] text-muted-foreground md:mt-10 md:py-0 md:text-sm">
            <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" aria-hidden />
            {t("scrollHint")}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
