import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/reveal";
import { StorySection } from "./section";
import { ThreadLeaf } from "./story-thread";

export function IntroSection() {
  const t = useTranslations("Home.intro");

  return (
    <StorySection aria-labelledby="intro-heading" className="pt-18">
      <ThreadLeaf top={150} variant="solid" side="inside" />
      <Reveal as="h2" id="intro-heading" className="font-heading text-[30px] leading-normal font-medium">
        {t("title")}
      </Reveal>
      <div className="mt-5 space-y-3.5 font-serif text-lg leading-[1.9] text-card-foreground">
        <Reveal as="p">
          {t.rich("who", { b: (chunks) => <strong className="font-medium text-foreground">{chunks}</strong> })}
        </Reveal>
        <Reveal as="p">{t("what")}</Reveal>
        <Reveal as="p">{t("where")}</Reveal>
      </div>
    </StorySection>
  );
}
