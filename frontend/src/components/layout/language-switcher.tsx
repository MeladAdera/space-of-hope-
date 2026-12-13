"use client";

import { Languages } from "lucide-react";
import { useLocale } from "next-intl";
import { Suspense } from "react";
import { locales } from "@/i18n/config";
import { getPathname, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Each language's name in that language, so its readers find it. */
const NAMES = { ar: "العربية", en: "English" } as const;

/**
 * A link to this same page in the other language. It is a plain <a> on purpose: a full page load
 * sets the direction, the fonts and the home story up again from nothing.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  // The page address is only known at request time on city pages, so Next needs a boundary here.
  return (
    <Suspense fallback={null}>
      <SwitcherLinks className={className} />
    </Suspense>
  );
}

function SwitcherLinks({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();

  return locales
    .filter((other) => other !== locale)
    .map((other) => {
      const path = getPathname({ href: pathname, locale: other });
      return (
        <a
          key={other}
          href={path}
          hrefLang={other}
          lang={other}
          // Keep the open leaf (?leaf=) or the section (#privacy). Read at click time.
          onClick={(event) => {
            event.currentTarget.href = path + window.location.search + window.location.hash;
          }}
          className={cn("items-center gap-1.5", className)}
        >
          <Languages className="size-4 shrink-0" aria-hidden />
          {NAMES[other]}
        </a>
      );
    });
}
