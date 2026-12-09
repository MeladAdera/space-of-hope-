import Image, { type StaticImageData } from "next/image";
import { useTranslations } from "next-intl";
import type { CSSProperties } from "react";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { KIND_TEXT_COLOR } from "@/features/leaves/components/leaf-kind-label";
import { cn } from "@/lib/utils";
import lantern from "../images/detail.jpg";
// Latakia's Roman arch: "Latakia Tetraporticus 4036" by Dosseman, CC BY-SA 4.0, via Wikimedia Commons (resized).
import arch from "../images/latakia-arch.jpg";
import road from "../images/wide.jpg";

/** Where a tile sits in the collage box, in % of the box. `start` is the reading side (right in Arabic). */
type Place = { start: number; top: number; width: number; height?: number; tilt: number };

/** Each tile has two places: `small` for phones and tablets (a narrow, tall box), `large` for desktop. */
type Places = { small: Place; large: Place; z: number };

const PHOTOS: { key: "road" | "arch" | "lantern"; src: StaticImageData; position: string; places: Places }[] = [
  {
    key: "arch",
    src: arch,
    position: "50% 40%",
    places: {
      small: { start: 2, top: 5, width: 58, height: 54, tilt: 2 },
      large: { start: 0, top: 12, width: 46, height: 64, tilt: 2 },
      z: 10,
    },
  },
  {
    key: "lantern",
    src: lantern,
    position: "50% 50%",
    places: {
      small: { start: 57, top: 0, width: 40, height: 33, tilt: -3 },
      large: { start: 45, top: 2, width: 31, height: 38, tilt: -3 },
      z: 20,
    },
  },
  {
    key: "road",
    src: road,
    position: "62% 50%",
    places: {
      small: { start: 47, top: 36, width: 50, height: 33, tilt: -1.5 },
      large: { start: 41, top: 50, width: 37, height: 32, tilt: -1.5 },
      z: 30,
    },
  },
];

// Two paper leaves pinned between the photos: the same leaves people plant on a city tree.
const NOTES: { kind: "wish" | "better"; places: Places }[] = [
  {
    kind: "wish",
    places: { small: { start: 4, top: 64, width: 45, tilt: 4 }, large: { start: 78, top: 20, width: 22, tilt: 5 }, z: 40 },
  },
  {
    kind: "better",
    places: { small: { start: 51, top: 74, width: 45, tilt: -4 }, large: { start: 6, top: 70, width: 27, tilt: -4 }, z: 40 },
  },
];

// The order the tiles come in on load: the big photo first, the notes last.
const ORDER = ["arch", "lantern", "road", "wish", "better"] as const;

/** The places go in as CSS variables; PLACE (below) picks the small or the large set by screen width. */
function tileStyle({ small, large, z }: Places, key: (typeof ORDER)[number]): CSSProperties {
  const vars = (p: Place, suffix: string) => ({
    [`--start${suffix}`]: `${p.start}%`,
    [`--top${suffix}`]: `${p.top}%`,
    [`--width${suffix}`]: `${p.width}%`,
    [`--height${suffix}`]: p.height ? `${p.height}%` : "auto",
    [`--tilt${suffix}`]: `${p.tilt}deg`,
  });
  return {
    ...vars(small, ""),
    ...vars(large, "-lg"),
    zIndex: z,
    animationDelay: `${300 + ORDER.indexOf(key) * 180}ms`,
  } as CSSProperties;
}

const PLACE =
  "[inset-inline-start:var(--start)] top-(--top) w-(--width) h-(--height) rotate-(--tilt) " +
  "lg:[inset-inline-start:var(--start-lg)] lg:top-(--top-lg) lg:w-(--width-lg) lg:h-(--height-lg) lg:rotate-(--tilt-lg)";

// Each tile drops in once on load, and straightens up a little under the mouse.
const TILE =
  "absolute animate-in fill-mode-both duration-1000 fade-in zoom-in-95 slide-in-from-bottom-4 transition-[rotate,scale] duration-500 ease-out hover:z-50! hover:scale-[1.03] hover:rotate-0! motion-reduce:animate-none";

/** The hero photos as a pinned collage, with two paper leaves between them. Phones and tablets use a tighter arrangement. */
export function HeroCollage({ className }: { className?: string }) {
  const t = useTranslations("Home.hero");
  const tKind = useTranslations("LeafKind");

  return (
    <div className={cn("relative w-full", className)}>
      {PHOTOS.map(({ key, src, position, places }) => (
        <figure
          key={key}
          className={cn(
            TILE,
            PLACE,
            "m-0 rounded-[14px] border bg-card p-1.5 shadow-[0_30px_60px_-30px_rgb(18_75_49/0.5)] lg:rounded-[18px] lg:p-2",
          )}
          style={tileStyle(places, key)}
        >
          <div className="relative size-full overflow-hidden rounded-[9px] bg-sage lg:rounded-[12px]">
            <Image
              src={src}
              alt={t(`photos.${key}.alt`)}
              fill
              priority={key === "arch"}
              sizes="(min-width: 1024px) 30vw, 60vw"
              placeholder="blur"
              className="object-cover"
              style={{ objectPosition: position }}
            />
          </div>
          <figcaption className="absolute start-3 top-3 rounded-full bg-soil/55 px-2 py-0.5 text-[10px] text-primary-foreground backdrop-blur-sm lg:start-4 lg:top-4 lg:px-2.5 lg:py-1 lg:text-[11px]">
            {t(`photos.${key}.caption`)}
          </figcaption>
        </figure>
      ))}

      {NOTES.map(({ kind, places }) => (
        <div
          key={kind}
          className={cn(
            TILE,
            PLACE,
            "rounded-xl border bg-card p-2.5 shadow-[0_24px_40px_-24px_rgb(18_75_49/0.45)] lg:rounded-2xl lg:p-4",
          )}
          style={tileStyle(places, kind)}
        >
          <p className="flex items-center gap-1.5 text-[11px] lg:gap-2 lg:text-xs">
            <KindIcon kind={kind} className="size-5 shrink-0 lg:size-7" />
            <strong className={cn("font-semibold", KIND_TEXT_COLOR[kind])}>{tKind(kind)}</strong>
          </p>
          <p className="mt-1 font-serif text-[12.5px] leading-snug text-card-foreground lg:mt-2 lg:text-[15px] lg:leading-relaxed">
            {t(`notes.${kind}.text`)}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground lg:mt-1.5 lg:text-[11px]">{t(`notes.${kind}.city`)}</p>
        </div>
      ))}
    </div>
  );
}
