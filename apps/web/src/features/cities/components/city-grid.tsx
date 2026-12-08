import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { getLocale } from "next-intl/server";
import { Skeleton } from "@/components/ui/skeleton";
import { localized } from "@/lib/localized";
import { getCities } from "../data";

const GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4";

export async function CityGrid() {
  const [cities, locale] = await Promise.all([getCities(), getLocale()]);

  return (
    <ul className={GRID}>
      {cities.map((city) => (
        <li key={city.slug}>
          <Link
            href={`/${city.slug}`}
            className="group flex min-h-14 items-center justify-between rounded-xl border bg-card px-4 py-3 font-heading text-lg transition-colors hover:border-ring hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {localized(city.name, locale)}
            <ChevronLeft
              className="size-4 text-muted-foreground transition-transform group-hover:-translate-x-0.5 ltr:rotate-180"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CityGridSkeleton() {
  return (
    <div className={GRID}>
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-14 rounded-xl" />
      ))}
    </div>
  );
}
