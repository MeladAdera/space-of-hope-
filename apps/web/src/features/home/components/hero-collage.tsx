import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { KIND_TEXT_COLOR } from "@/features/leaves/components/leaf-kind-label";
import { cn } from "@/lib/utils";
import detail from "../images/detail.jpg";
import mid from "../images/mid.jpg";
import wide from "../images/wide.jpg";

/** Where a tile sits in the collage box, in % of the box. `start` is the reading side (right in Arabic). */
type Place = { start: number; top: number; width: number; height?: number; tilt: number; z: number };

const PHOTOS: { key: "detail" | "mid" | "wide"; src: StaticImageData; position: string; place: Place }[] = [
  { key: "wide", src: wide, position: "62% 50%", place: { start: 0, top: 12, width: 46, height: 64, tilt: 2, z: 10 } },
  { key: "detail", src: detail, position: "50% 50%", place: { start: 45, top: 2, width: 31, height: 38, tilt: -3, z: 20 } },
  { key: "mid", src: mid, position: "40% 40%", place: { start: 41, top: 50, width: 37, height: 32, tilt: -1.5, z: 30 } },
];

// Two paper leaves pinned between the photos: the same leaves people plant on a city tree.
const NOTES: { kind: "wish" | "better"; place: Place }[] = [
  { kind: "wish", place: { start: 78, top: 20, width: 22, tilt: 5, z: 40 } },
  { kind: "better", place: { start: 6, top: 70, width: 27, tilt: -4, z: 40 } },
];

// The order the tiles come in on load: the big photo first, the notes last.
const ORDER = ["wide", "detail", "mid", "wish", "better"] as const;

function tileStyle(place: Place, key: (typeof ORDER)[number]): CSSProperties {
  return {
    insetInlineStart: `${place.start}%`,
    top: `${place.top}%`,
    width: `${place.width}%`,
    height: place.height ? `${place.height}%` : undefined,
    zIndex: place.z,
    rotate: `${place.tilt}deg`,
    animationDelay: `${300 + ORDER.indexOf(key) * 180}ms`,
  };
}

// Each tile drops in once on load, and straightens up a little under the mouse.
const TILE =
  "absolute animate-in fill-mode-both duration-1000 fade-in zoom-in-95 slide-in-from-bottom-4 transition-[rotate,scale] duration-500 ease-out hover:z-50! hover:scale-[1.03] hover:rotate-0! motion-reduce:animate-none";

/** Desktop only: the hero photos as a pinned collage, with two paper leaves between them. */
export function HeroCollage({ className }: { className?: string }) {
  const t = useTranslations("Home.hero");
  const tKind = useTranslations("LeafKind");

  return (
    <div className={cn("relative h-[min(700px,78svh)] w-full", className)}>
      {PHOTOS.map(({ key, src, position, place }) => (
        <figure
          key={key}
          className={cn(TILE, "m-0 rounded-[18px] border bg-card p-2 shadow-[0_30px_60px_-30px_rgb(18_75_49/0.5)]")}
          style={tileStyle(place, key)}
        >
          <div className="relative size-full overflow-hidden rounded-[12px] bg-sage">
            <Image
              src={src}
              alt={t(`photos.${key}.alt`)}
              fill
              priority={key === "wide"}
              sizes="30vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: position }}
            />
          </div>
          <figcaption className="absolute start-4 top-4 rounded-full bg-soil/55 px-2.5 py-1 text-[11px] text-primary-foreground backdrop-blur-sm">
            {t(`photos.${key}.caption`)}
          </figcaption>
        </figure>
      ))}

      {NOTES.map(({ kind, place }) => (
        <div
          key={kind}
          className={cn(TILE, "rounded-2xl border bg-card p-4 shadow-[0_24px_40px_-24px_rgb(18_75_49/0.45)]")}
          style={tileStyle(place, kind)}
        >
          <p className="flex items-center gap-2 text-xs">
            <KindIcon kind={kind} className="size-7 shrink-0" />
            <strong className={cn("font-semibold", KIND_TEXT_COLOR[kind])}>{tKind(kind)}</strong>
          </p>
          <p className="mt-2 font-serif text-[15px] leading-relaxed text-card-foreground">{t(`notes.${kind}.text`)}</p>
          <p className="mt-1.5 text-[11px] text-muted-foreground">{t(`notes.${kind}.city`)}</p>
        </div>
      ))}
    </div>
  );
}
