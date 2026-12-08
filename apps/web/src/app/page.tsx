import { Flower2, ShieldCheck, Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { CityGrid, CityGridSkeleton } from "@/features/cities/components/city-grid";

const STEPS = [
  { key: "plant", Icon: Sprout },
  { key: "review", Icon: ShieldCheck },
  { key: "bloom", Icon: Flower2 },
] as const;

export default function HomePage() {
  const t = useTranslations("Home");

  return (
    <Container className="space-y-16 py-12 sm:py-20">
      <section className="max-w-2xl space-y-5">
        <h1 className="font-heading text-4xl leading-snug font-medium sm:text-5xl">{t("title")}</h1>
        <p className="font-serif text-lg leading-loose text-card-foreground sm:text-xl">
          {t("intro")}
        </p>
      </section>

      <section aria-labelledby="cities-heading" className="space-y-5">
        <div className="space-y-1">
          <h2 id="cities-heading" className="font-heading text-2xl font-medium">
            {t("citiesHeading")}
          </h2>
          <p className="text-muted-foreground">{t("citiesHint")}</p>
        </div>
        <Suspense fallback={<CityGridSkeleton />}>
          <CityGrid />
        </Suspense>
      </section>

      <section aria-labelledby="how-heading" className="space-y-5">
        <h2 id="how-heading" className="font-heading text-2xl font-medium">
          {t("howHeading")}
        </h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map(({ key, Icon }) => (
            <li key={key} className="flex gap-3 rounded-xl border bg-card p-4">
              <Icon className="mt-1 size-5 shrink-0 text-better" aria-hidden />
              <p className="leading-relaxed">{t(`how.${key}`)}</p>
            </li>
          ))}
        </ol>
      </section>
    </Container>
  );
}
