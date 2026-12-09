import { useTranslations } from "next-intl";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { LeafVeins } from "@/features/leaves/components/leaf-veins";
import { LEAF_SHAPE, LEAF_SURFACE } from "@/features/leaves/leaf-look";
import { KIND_TEXT_COLOR } from "@/features/leaves/components/leaf-kind-label";
import { LEAF_KINDS } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Chapter, ChapterColumns, rise } from "./chapter";

/**
 * Chapter 2: why this place exists, and the three kinds of leaf. The vine starts just above this title.
 * The kinds are three small paper leaves (the same look as the plant form and the featured cards).
 */
export function IntroChapter() {
  const t = useTranslations("Home.intro");
  const tKind = useTranslations("LeafKind");

  return (
    <Chapter name="intro" aria-labelledby="intro-heading">
      <ChapterColumns>
        <h2
          id="intro-heading"
          data-vine="intro"
          className="font-heading text-[30px] leading-normal font-medium md:text-5xl md:leading-snug lg:text-6xl xl:text-7xl"
          {...rise(0)}
        >
          {t("title")}
        </h2>
        <div>
          <div className="space-y-3.5 font-serif text-lg leading-[1.9] text-card-foreground xl:text-xl" {...rise(2)}>
            <p>{t.rich("who", { b: (chunks) => <strong className="font-medium text-foreground">{chunks}</strong> })}</p>
            <p>{t("what")}</p>
            <p>{t("where")}</p>
          </div>

          {/* The three kinds of leaf, each with its drawing: the same drawings grow on the city tree. */}
          <ul className="mt-8 grid gap-3 sm:grid-cols-3 lg:mt-10 lg:gap-4">
            {LEAF_KINDS.map((kind, i) => (
              <li
                key={kind}
                className={cn(
                  "relative isolate flex items-center gap-3 overflow-hidden px-4 py-3.5 sm:flex-col sm:items-start sm:gap-2 sm:px-5 sm:pt-5 sm:pb-6",
                  LEAF_SHAPE,
                  "rounded-[2rem_0.75rem]",
                  LEAF_SURFACE[kind],
                )}
                {...rise(3 + i)}
              >
                <LeafVeins />
                <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-card shadow-sm sm:size-14">
                  <KindIcon kind={kind} className="size-8 sm:size-9" />
                </span>
                <p className="relative text-[15px] leading-relaxed text-muted-foreground">
                  <strong className={cn("block text-base font-semibold", KIND_TEXT_COLOR[kind])}>{tKind(kind)}</strong>
                  {t(`kinds.${kind}`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </ChapterColumns>
    </Chapter>
  );
}
