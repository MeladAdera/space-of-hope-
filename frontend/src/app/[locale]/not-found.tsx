import { ArrowRight, TreeDeciduous } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { getCities } from "@/features/cities/data";
import { UnplantedPatch } from "@/features/not-found/components/unplanted-patch";
import type { City } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <Container className="flex flex-col items-center gap-6 py-14 text-center md:py-20">
      <UnplantedPatch className="w-52 animate-in duration-700 fade-in zoom-in-95 md:w-64" />

      <div className="flex max-w-xl flex-col items-center gap-4">
        <h1 className="font-heading text-3xl leading-snug font-medium md:text-4xl">{t("NotFound.title")}</h1>
        <p className="text-lg text-muted-foreground">{t("NotFound.body")}</p>

        <Link
          href="/"
          className={cn(buttonVariants({ size: "lg" }), "mt-2 h-12 w-full max-w-xs gap-2 rounded-full text-base sm:w-auto sm:px-10")}
        >
          {/* Points back (right in Arabic). */}
          <ArrowRight className="ltr:rotate-180" aria-hidden />
          {t("Common.backHome")}
        </Link>

        {/* The cities come from the API; without it, the page still shows the rest. */}
        <Suspense fallback={null}>
          <CityLinks />
        </Suspense>
      </div>
    </Container>
  );
}

async function CityLinks() {
  const [t, locale, cities] = await Promise.all([
    getTranslations("NotFound"),
    getLocale(),
    getCities().catch((): City[] => []),
  ]);
  if (cities.length === 0) return null;

  return (
    <nav aria-label={t("orCity")} className="mt-6 flex flex-col items-center gap-3">
      <p className="text-sm text-muted-foreground">{t("orCity")}</p>
      <ul className="flex flex-wrap justify-center gap-2">
        {cities.map((city) => (
          <li key={city.slug}>
            <Link
              href={`/${city.slug}`}
              className="group inline-flex min-h-9 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <TreeDeciduous className="size-4 text-leaf transition-colors group-hover:text-primary-foreground" aria-hidden />
              {t("cityTree", { city: localized(city.name, locale) })}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
