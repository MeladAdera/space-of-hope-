import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { getCities } from "@/features/cities/data";
import type { City } from "@/lib/api/types";
import { buttonVariants } from "@/components/ui/button";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { HeaderBar } from "./header-bar";
import { LogoMark } from "./logo-mark";

/** The header on every page. The cities come from the API (cached); without it the menu just has no cities. */
export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderPlaceholder />}>
      <HeaderWithCities />
    </Suspense>
  );
}

async function HeaderWithCities() {
  const [cities, locale] = await Promise.all([getCities().catch((): City[] => []), getLocale()]);
  return <HeaderBar cities={cities.map((city) => ({ slug: city.slug, name: localized(city.name, locale) }))} />;
}

/**
 * Shown for a moment while the header loads. It must not read the page address
 * (usePathname), because Next only allows that inside a Suspense boundary.
 */
async function HeaderPlaceholder() {
  const t = await getTranslations("Common");
  return (
    <header data-site-header>
      <Container className="flex h-16 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[17px] font-medium">
          <LogoMark />
          {t("appName")}
        </Link>
        <Link href="/#plant" className={cn(buttonVariants(), "ms-auto h-10 rounded-full px-4 text-sm md:h-11 md:px-5")}>
          {t("nav.plant")}
        </Link>
      </Container>
    </header>
  );
}
