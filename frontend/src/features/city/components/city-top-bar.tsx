"use client";

import { Menu } from "@base-ui/react/menu";
import { ArrowLeft, Check, ChevronDown, MapPin, Share2 } from "lucide-react";
import { getPathname, Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import type { CityOption } from "@/features/cities/city-option";
import { shareLink } from "@/lib/share";
import { cn } from "@/lib/utils";

const PILL =
  "inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none";

/** Back home, jump to another city, and share this one. */
export function CityTopBar({ city, cities }: { city: CityOption; cities: CityOption[] }) {
  const t = useTranslations();
  const locale = useLocale();

  async function share() {
    // The city's own link, even when a leaf is open (each leaf has its own share button).
    const url = new URL(getPathname({ href: `/${city.slug}`, locale }), window.location.origin).href;
    const outcome = await shareLink({ title: t("Metadata.cityTitle", { city: city.name }), text: t("City.shareText", { city: city.name }), url });
    if (outcome === "copied") toast.success(t("City.shareCopied"));
    if (outcome === "failed") toast.error(t("City.shareError"));
  }

  return (
    <nav aria-label={t("City.barLabel")} className="flex items-center gap-2">
      <Link
        href="/"
        aria-label={t("Common.backHome")}
        className={cn(PILL, "size-11 justify-center px-0")}
      >
        <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
      </Link>

      <Menu.Root>
        <Menu.Trigger aria-label={t("City.changeCityOf", { city: city.name })} className={cn(PILL, "data-popup-open:bg-secondary")}>
          <MapPin className="size-4 text-leaf" aria-hidden />
          {city.name}
          <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 in-data-popup-open:rotate-180" aria-hidden />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="start" sideOffset={8} className="z-50 outline-none">
            <Menu.Popup className="max-h-[min(24rem,var(--available-height))] w-56 origin-(--transform-origin) overflow-y-auto rounded-2xl border bg-card p-1.5 shadow-lg transition-[opacity,scale] duration-200 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
              <p className="px-3 pt-1.5 pb-1 text-xs text-muted-foreground">{t("City.changeCity")}</p>
              {cities.map((option) => {
                const current = option.slug === city.slug;
                return (
                  <Menu.LinkItem
                    key={option.slug}
                    closeOnClick
                    render={<Link href={`/${option.slug}`} />}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center justify-between gap-2 rounded-xl px-3 text-sm outline-none data-highlighted:bg-secondary",
                      current && "font-semibold text-primary",
                    )}
                  >
                    {option.name}
                    {current && <Check className="size-4" aria-hidden />}
                  </Menu.LinkItem>
                );
              })}
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <button type="button" onClick={share} className={cn(PILL, "ms-auto")}>
        <Share2 className="size-4" aria-hidden />
        <span className="max-sm:sr-only">{t("City.share")}</span>
      </button>
    </nav>
  );
}
