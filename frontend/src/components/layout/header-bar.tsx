"use client";

import { Menu } from "@base-ui/react/menu";
import { Check, ChevronDown, House, Info, Menu as MenuIcon, Sparkles, Sprout, TreeDeciduous } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useScrolled } from "@/lib/use-scrolled";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { LogoMark } from "./logo-mark";

export type NavCity = { slug: string; name: string };

const PLANT_HREF = "/#plant";

/** A quiet text link; the current page gets a green underline. */
const NAV_LINK =
  "relative flex min-h-11 items-center gap-1.5 text-sm text-foreground/75 transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-2 aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-leaf data-popup-open:text-foreground";

/**
 * The site header. Desktop: logo, 3 quiet links (cities menu, free services, about) and one
 * «ازرع ورقتك» button. Phone: logo, a small plant button and ☰, which opens a bottom sheet.
 * Sticky with a frosted look once you scroll (not on the home story, see story.css).
 */
export function HeaderBar({ cities }: { cities: NavCity[] }) {
  const t = useTranslations("Common");
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const current = (href: string) => (pathname === href ? ("page" as const) : undefined);
  const cityNow = cities.find((city) => pathname === `/${city.slug}`);

  return (
    <header
      data-site-header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 data-scrolled:bg-background/85 data-scrolled:shadow-[0_1px_0_var(--border)] data-scrolled:backdrop-blur-md"
    >
      <Container className="flex h-16 items-center gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[17px] font-medium">
          <LogoMark />
          {t("appName")}
        </Link>

        {/* ---- Tablet and desktop ---- */}
        <nav aria-label={t("mainNav")} className="ms-8 hidden items-center gap-6 md:flex lg:ms-12 lg:gap-8">
          {cities.length > 0 && (
            <Menu.Root>
              <Menu.Trigger className={NAV_LINK} aria-current={cityNow ? "page" : undefined}>
                {t("nav.cities")}
                <ChevronDown
                  className="size-4 transition-transform duration-200 in-data-popup-open:rotate-180"
                  aria-hidden
                />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner side="bottom" align="start" sideOffset={4} className="z-50 outline-none">
                  <Menu.Popup className="max-h-[min(26rem,var(--available-height))] w-60 origin-(--transform-origin) overflow-y-auto rounded-2xl border bg-card p-1.5 shadow-lg transition-[opacity,scale] duration-200 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                    <p className="px-3 pt-1.5 pb-1 text-xs text-muted-foreground">{t("nav.pickCity")}</p>
                    {cities.map((city) => {
                      const here = city.slug === cityNow?.slug;
                      return (
                        <Menu.LinkItem
                          key={city.slug}
                          render={<Link href={`/${city.slug}`} />}
                          aria-current={here ? "page" : undefined}
                          className={cn(
                            "flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm outline-none data-highlighted:bg-secondary",
                            here && "font-semibold",
                          )}
                        >
                          <TreeDeciduous className="size-4 text-leaf" aria-hidden />
                          {city.name}
                          {here && <Check className="ms-auto size-4" aria-hidden />}
                        </Menu.LinkItem>
                      );
                    })}
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          )}
          <Link href="/services" aria-current={current("/services")} className={NAV_LINK}>
            {t("services")}
            {/* A small green dot: this page is "coming soon". */}
            <span className="size-1.5 rounded-full bg-better" aria-hidden />
            <span className="sr-only"> ({t("soon")})</span>
          </Link>
          <Link href="/about" aria-current={current("/about")} className={NAV_LINK}>
            {t("about")}
          </Link>
        </nav>

        <Link
          href={PLANT_HREF}
          className={cn(buttonVariants(), "ms-auto hidden h-11 gap-1.5 rounded-full px-5 text-sm md:inline-flex")}
        >
          <Sprout aria-hidden />
          {t("nav.plant")}
        </Link>

        {/* ---- Phone: «عن المنصّة» sits where the plant button is on desktop ---- */}
        <Link
          href="/about"
          aria-current={current("/about")}
          className="ms-auto flex h-10 items-center rounded-full border border-border px-4 text-sm font-medium hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-[current=page]:bg-secondary md:hidden"
        >
          {t("nav.meetUs")}
        </Link>

        {/* ---- Phone ---- */}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t("nav.openMenu")}
          aria-expanded={open}
          className="-me-2 flex size-11 items-center justify-center rounded-full hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none md:hidden"
        >
          <MenuIcon className="size-5" aria-hidden />
        </button>
      </Container>

      <Sheet open={open} onOpenChange={setOpen} title={t("nav.menu")}>
        <nav aria-label={t("mainNav")}>
          <ul className="space-y-1">
            {[
              { href: "/", label: t("nav.home"), Icon: House },
              { href: "/services", label: t("services"), Icon: Sparkles, soon: true },
              { href: "/about", label: t("about"), Icon: Info },
            ].map(({ href, label, Icon, soon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current(href)}
                  onClick={() => setOpen(false)}
                  className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-base hover:bg-secondary aria-[current=page]:bg-secondary aria-[current=page]:font-medium"
                >
                  <Icon className="size-5 text-better" aria-hidden />
                  {label}
                  {soon && (
                    <span className="ms-auto rounded-full bg-secondary px-2.5 py-0.5 text-xs text-better">
                      {t("soon")}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>

          {cities.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-3 px-1 text-sm text-muted-foreground">{t("nav.pickCity")}</p>
              <ul className="flex flex-wrap gap-2">
                {cities.map((city) => (
                  <li key={city.slug}>
                    <Link
                      href={`/${city.slug}`}
                      aria-current={current(`/${city.slug}`)}
                      onClick={() => setOpen(false)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-medium aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                    >
                      <TreeDeciduous className="size-4 text-leaf" aria-hidden />
                      {city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href={PLANT_HREF}
            onClick={() => setOpen(false)}
            className={cn(buttonVariants({ size: "lg" }), "mt-6 h-12 w-full gap-2 rounded-full text-base")}
          >
            <Sprout aria-hidden />
            {t("nav.plant")}
          </Link>
        </nav>
      </Sheet>
    </header>
  );
}
