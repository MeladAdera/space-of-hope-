import { useTranslations } from "next-intl";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { KIND_TEXT_COLOR } from "@/features/leaves/components/leaf-kind-label";
import { LEAF_KINDS } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Chapter, ChapterColumns, rise } from "./chapter";

/** Chapter 2: why this place exists, and the three kinds of leaf. The vine starts just above this title. */
export function IntroChapter() {
  const t = useTranslations("Home.intro");
  const tKind = useTranslations("LeafKind");

  return (
    <Chapter name="intro" aria-labelledby="intro-heading">
      <ChapterColumns>
        <div {...rise(0)}>
          <h2
            id="intro-heading"
            data-vine="intro"
            className="font-heading text-[30px] leading-normal font-medium md:text-5xl md:leading-snug md:max-lg:ltr:pe-8 md:max-lg:ltr:text-[40px] lg:text-6xl"
          >
            {t("title")}
          </h2>
          {/* A small, light line under the big title. */}
          <p className="mt-3 text-base font-light text-muted-foreground md:mt-4 md:text-lg">{t("subtitle")}</p>
        </div>
        <div>
          <div className="space-y-3.5 font-serif text-lg leading-[1.9] text-card-foreground" {...rise(2)}>
            <p>{t.rich("who", { b: (chunks) => <strong className="font-medium text-foreground">{chunks}</strong> })}</p>
            <p>{t("believe")}</p>
            <p>{t("what")}</p>
            <p>{t("together")}</p>
            <p className="font-medium text-foreground">{t("closing")}</p>
          </div>

          {/* The three kinds of leaf, each with its drawing: the same drawings grow on the city tree. */}
          <ul className="mt-8 space-y-4 border-t pt-6">
            {LEAF_KINDS.map((kind, i) => (
              <li key={kind} className="flex items-center gap-3.5" {...rise(3 + i)}>
                <KindIcon kind={kind} className="size-10 shrink-0" />
                <p className="text-[15px] text-muted-foreground">
                  <strong className={cn("font-semibold", KIND_TEXT_COLOR[kind])}>{tKind(kind)}</strong>
                  {" · "}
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
