"use client";

import { ChevronDown, Pause, Play } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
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
    <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-3xl flex-col">
      <div className="relative mx-4 mt-1 h-[min(500px,60svh)] overflow-hidden rounded-md bg-sage sm:mx-6 lg:h-[min(560px,62svh)]">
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
              sizes="(min-width: 768px) 720px, 100vw"
              placeholder="blur"
              className={cn(
                "object-cover",
                // Fade in, then zoom slowly. When it fades out, wait before resetting the zoom.
                active
                  ? "opacity-100 transition-[opacity,scale] duration-[1.6s,7s] ease-[ease,linear]"
                  : "opacity-0 transition-[opacity,scale] delay-[0s,1.7s] duration-[1.6s,0s]",
                active && started && !reduceMotion ? "scale-109" : "scale-100",
              )}
              style={{ objectPosition: photo.position }}
            />
          );
        })}

        <p
          aria-live="polite"
          className="absolute start-3 bottom-3 rounded-full bg-primary/85 px-3 py-1.5 text-xs text-primary-foreground"
        >
          {t(`photos.${current.key}.caption`)}
        </p>
        {!reduceMotion && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? t("play") : t("pause")}
            className="absolute end-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-primary/85 text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        )}
      </div>

      <div className="mx-auto w-full max-w-xl animate-in px-6 pt-6 duration-1400 fill-mode-both delay-1000 fade-in slide-in-from-bottom-2 sm:px-8">
        <p className="mb-2 text-sm text-muted-foreground">{t("eyebrow")}</p>
        <h1 className="font-heading text-[30px] leading-normal font-medium sm:text-4xl">
          {t.rich("title", {
            mark: (chunks) => <mark className="rounded bg-secondary px-1.5 text-inherit">{chunks}</mark>,
          })}
        </h1>
        <p className="mt-2.5 font-serif text-[19px] leading-relaxed text-card-foreground">{t("question")}</p>
      </div>

      <p className="mx-auto mt-auto flex w-full max-w-xl items-center gap-2 px-6 py-6 text-[13px] text-muted-foreground sm:px-8">
        <ChevronDown className="size-4" aria-hidden />
        {t("scrollHint")}
      </p>
    </section>
  );
}
