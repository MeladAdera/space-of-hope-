import { Sprout } from "lucide-react";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AUTHOR } from "@/features/about/author";
import { getCities } from "@/features/cities/data";
import type { City } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { Container } from "./container";
import { LogoMark } from "./logo-mark";

/** How many cities the footer lists (the pinned ones come first). */
const FOOTER_CITIES = 6;

const LINK =
  "text-[15px] text-primary-foreground/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline";
const HEADING = "mb-4 font-heading text-lg font-medium text-primary-foreground";

/**
 * The dark green footer on every page: the brand, the platform links, the first cities,
 * and a thin bottom line. Phone: the brand on top, then the 2 link groups side by side.
 */
export async function SiteFooter() {
  const t = await getTranslations("Common");

  return (
    <footer data-site-footer className="bg-soil text-leaf-soft">
      <Container className="pt-12 pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.6fr_1fr_1fr]">
          {/* ---- The brand ---- */}
          <div className="col-span-2 max-w-sm md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2.5 text-lg font-medium text-primary-foreground">
              <LogoMark size={38} />
              {t("appName")}
            </Link>
            <p className="mt-4 font-heading text-2xl text-primary-foreground">{t("tagline")}</p>
            <p className="mt-2 text-[15px] leading-loose text-leaf-soft">{t("footer.about")}</p>
            <Link
              href="/#plant"
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-leaf-soft/30 px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-soil"
            >
              <Sprout className="size-4" aria-hidden />
              {t("nav.plant")}
            </Link>
          </div>

          {/* ---- The platform ---- */}
          <nav aria-label={t("footer.platform")}>
            <p className={HEADING}>{t("footer.platform")}</p>
            <ul className="space-y-3">
              <li>
                <Link href="/" className={LINK}>
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link href="/about" className={LINK}>
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link href="/about#privacy" className={LINK}>
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/services" className={LINK}>
                  {t("services")}
                </Link>
                <span className="ms-2 rounded-full bg-leaf-soft/15 px-2 py-0.5 text-xs text-leaf-soft">{t("soon")}</span>
              </li>
            </ul>
          </nav>

          {/* ---- The cities (from the API; hidden if it can't load) ---- */}
          <Suspense fallback={null}>
            <FooterCities label={t("footer.cities")} />
          </Suspense>
        </div>

        {/* ---- Bottom line ---- */}
        <div className="mt-12 flex flex-col gap-3 border-t border-leaf-soft/15 pt-6 text-sm text-leaf-soft/80 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("independent")}</p>
          <p className="flex items-center gap-1.5">
            <Sprout className="size-4 text-leaf" aria-hidden />
            {t("footer.signature")}
            <span aria-hidden>·</span>
            <a
              href={AUTHOR.website}
              target="_blank"
              rel="noreferrer"
              dir="ltr"
              className="font-medium text-primary-foreground underline decoration-leaf underline-offset-4 hover:decoration-2"
            >
              {AUTHOR.name}
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
}

async function FooterCities({ label }: { label: string }) {
  const [locale, cities] = await Promise.all([getLocale(), getCities().catch((): City[] => [])]);
  if (cities.length === 0) return null;

  return (
    <nav aria-label={label}>
      <p className={HEADING}>{label}</p>
      <ul className="space-y-3">
        {cities.slice(0, FOOTER_CITIES).map((city) => (
          <li key={city.slug}>
            <Link href={`/${city.slug}`} className={LINK}>
              {localized(city.name, locale)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
