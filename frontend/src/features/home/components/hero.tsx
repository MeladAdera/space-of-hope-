import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Chapter } from "./chapter";
import { HeroCollage } from "./hero-collage";

export function Hero() {
  const t = useTranslations("Home.hero");

  return (
    <Chapter
      name="hero"
      aria-labelledby="hero-heading"
      className="min-h-[calc(100svh-4rem)] justify-start py-0 md:justify-center md:py-8"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col md:grid md:flex-none md:grid-cols-[1fr_1.2fr] md:items-center md:gap-x-12 md:px-8 lg:grid-cols-[1.4fr_1fr] lg:gap-x-16">
        {/* The photos as a pinned collage. Phone: on top, then the text. Tablet: the wider end column.
            Desktop: the reading side, the text beside it. */}
        <HeroCollage className="mx-6 mt-3 h-[min(470px,58svh)] w-auto sm:mx-10 md:w-full md:order-last md:mx-0 md:h-[min(760px,80svh)] lg:order-none lg:h-[min(700px,78svh)]" />

        {/* The hero is on screen at load, so it uses a CSS entrance (not the chapter rise-in). */}
        <div className="flex flex-1 animate-in flex-col px-6 pt-6 duration-1400 fill-mode-both delay-1000 fade-in slide-in-from-bottom-2 sm:px-8 md:flex-none md:p-0">
          <p className="mb-2 text-sm text-muted-foreground">{t("eyebrow")}</p>
          <h1 id="hero-heading" className="font-heading text-[30px] leading-normal font-medium sm:text-4xl lg:text-6xl lg:leading-snug">
            {t.rich("title", {
              mark: (chunks) => <mark className="rounded bg-secondary px-1.5 text-inherit">{chunks}</mark>,
            })}
          </h1>
          <p className="mt-2.5 font-serif text-[19px] leading-relaxed text-card-foreground lg:max-w-lg lg:text-2xl">{t("lead")}</p>

          <p className="mt-auto flex items-center gap-2 py-6 text-[13px] text-muted-foreground md:mt-10 md:py-0 md:text-sm">
            <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" aria-hidden />
            {t("scrollHint")}
          </p>
        </div>
      </div>
    </Chapter>
  );
}
