"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LEAF_KINDS, type LeafKind } from "@/lib/api/types";
import { useCityLeaves } from "../use-city-leaves";
import { LeafCard } from "./leaf-card";

type Filter = LeafKind | "all";
const FILTERS: Filter[] = ["all", ...LEAF_KINDS];
const GRID = "grid gap-4 sm:grid-cols-2";

export function LeafList({ citySlug }: { citySlug: string }) {
  const t = useTranslations();
  const { state, retry } = useCityLeaves(citySlug);
  const [filter, setFilter] = useState<Filter>("all");

  if (state.status === "loading") {
    return (
      <div className={GRID} aria-busy>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-44 rounded-xl" />
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="space-y-3 rounded-xl border border-dashed p-6 text-center" role="alert">
        <p>{t("City.loadError")}</p>
        <Button variant="outline" onClick={retry}>
          {t("Common.tryAgain")}
        </Button>
      </div>
    );
  }

  const leaves =
    filter === "all" ? state.leaves : state.leaves.filter((leaf) => leaf.kind === filter);

  return (
    <div className="space-y-4">
      <div role="group" aria-label={t("City.filterLabel")} className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className="h-9 rounded-full px-4"
          >
            {t(`LeafKind.${f}`)}
          </Button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {t("City.leafCount", { count: leaves.length })}
      </p>

      {leaves.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {t(state.leaves.length === 0 ? "City.empty" : "City.emptyFiltered")}
        </p>
      ) : (
        <ul className={GRID}>
          {leaves.map((leaf) => (
            <li key={leaf.id}>
              <LeafCard leaf={leaf} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
