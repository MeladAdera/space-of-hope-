"use client";

import { Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import type { CityOption } from "@/features/cities/city-option";
import { Skeleton } from "@/components/ui/skeleton";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { LeafCard } from "@/features/leaves/components/leaf-card";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { LEAF_PARAM } from "@/features/leaves/leaf-link";
import { useCityLeaves } from "@/features/leaves/use-city-leaves";
import { LEAF_KINDS, type Leaf } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { MAX_TREE_LEAVES } from "../tree-layout";
import { CityTopBar } from "./city-top-bar";
import { CityTree, type Filter } from "./city-tree";
import { LeafSheet } from "./leaf-sheet";

const FILTERS: Filter[] = ["all", ...LEAF_KINDS];

/**
 * The city page: the tree first (with the kind filters and the plant button under it),
 * then every leaf as a card. Tapping a leaf on the tree opens it in a sheet.
 */
export function CityView({ city, cities }: { city: CityOption; cities: CityOption[] }) {
  const t = useTranslations();
  const { state, retry, refresh, updateLeaf } = useCityLeaves(city.slug);
  const [filter, setFilter] = useState<Filter>("all");
  const [openLeafId, setOpenLeafId] = useState<string | null>(null);
  const [lastLeafId, setLastLeafId] = useState<string | null>(null);
  const [planting, setPlanting] = useState(false);
  // The plant form starts on this city; the visitor can pick another one in it.
  const [plantCity, setPlantCity] = useState(city.slug);
  // Unique ids: Next keeps the last city page hidden in the document (for a quick "back"), so fixed ids would repeat.
  const headingId = useId();
  const leavesHeadingId = useId();

  // A shared leaf link (/aleppo?leaf=<id>) opens that leaf once the leaves are here.
  const pathname = usePathname();
  const linkedId = useSearchParams().get(LEAF_PARAM);

  const leaves = state.status === "ready" ? state.leaves : null;
  const shownLeaves = leaves && filter !== "all" ? leaves.filter((leaf) => leaf.kind === filter) : leaves;
  const linkedLeafId = linkedId && leaves?.some((leaf) => leaf.id === linkedId) ? linkedId : null;
  const shownLeafId = openLeafId ?? linkedLeafId;
  const sheetLeaf = leaves?.find((leaf) => leaf.id === (lastLeafId ?? linkedLeafId)) ?? null;

  function openLeaf(leaf: Leaf) {
    setLastLeafId(leaf.id);
    setOpenLeafId(leaf.id);
  }

  function closeLeaf() {
    // Keep the leaf while the sheet slides away, and drop ?leaf= so it does not open again.
    if (shownLeafId) setLastLeafId(shownLeafId);
    setOpenLeafId(null);
    if (linkedId) window.history.replaceState(null, "", pathname);
  }

  return (
    <Container className="pb-16">
      <CityTopBar city={city} cities={cities} />

      {/* 1. The tree: the first thing on the page. */}
      <section aria-labelledby={headingId} className="flex flex-col items-center pt-6 text-center md:pt-4">
        <p className="text-sm text-muted-foreground">{t("City.eyebrow")}</p>
        <h1 id={headingId} data-city-heading className="mt-1 font-heading text-3xl leading-normal font-medium text-balance sm:text-4xl lg:text-5xl lg:leading-snug">
          {t("City.title", { city: city.name })}
        </h1>
        {leaves && leaves.length > 0 && <p className="mt-1 text-sm text-muted-foreground">{t("City.tapHint")}</p>}

        <CityTree
          leaves={leaves}
          filter={filter}
          selectedId={shownLeafId}
          onSelect={openLeaf}
          className="mt-2 w-[min(100%,46rem,calc((100svh-23rem)*1.15))] min-w-[min(100%,20rem)]"
        />

        {/* The legend is also the filter: each kind with its drawing and how many there are. */}
        <div role="group" aria-label={t("City.filterLabel")} className="mt-2 grid w-full max-w-sm grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center">
          {FILTERS.map((f) => {
            const count = leaves ? (f === "all" ? leaves.length : leaves.filter((leaf) => leaf.kind === f).length) : null;
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
                  active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary",
                )}
              >
                {f !== "all" && <KindIcon kind={f} className="size-5" />}
                {t(`LeafKind.${f}`)}
                {count !== null && (
                  <span className={cn("tabular-nums", active ? "opacity-80" : "text-muted-foreground")}>{count}</span>
                )}
              </button>
            );
          })}
        </div>

        <Button size="lg" onClick={() => {
            setPlantCity(city.slug);
            setPlanting(true);
          }} className="mt-5 h-12 rounded-full px-7 text-base">
          <Sprout aria-hidden />
          {t("City.plantCta")}
        </Button>
      </section>

      {/* 2. Every leaf, as a card. */}
      <section aria-labelledby={leavesHeadingId} className="mt-16 md:mt-20">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b pb-3">
          <h2 id={leavesHeadingId} className="font-heading text-2xl font-medium">
            {t("City.allLeaves")}
          </h2>
          {shownLeaves && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {t("City.leafCount", { count: shownLeaves.length })}
              {leaves && leaves.length > MAX_TREE_LEAVES && filter === "all" && ` · ${t("City.treeCap", { count: MAX_TREE_LEAVES })}`}
            </p>
          )}
        </div>

        {state.status === "loading" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        )}

        {state.status === "error" && (
          <div className="space-y-3 rounded-xl border border-dashed p-6 text-center" role="alert">
            <p>{t("City.loadError")}</p>
            <Button variant="outline" onClick={retry}>
              {t("Common.tryAgain")}
            </Button>
          </div>
        )}

        {shownLeaves?.length === 0 && (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            {t(leaves?.length === 0 ? "City.empty" : "City.emptyFiltered")}
          </p>
        )}

        {shownLeaves && shownLeaves.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shownLeaves.map((leaf) => (
              <li key={leaf.id}>
                <LeafCard leaf={leaf} onMeToo={(result) => updateLeaf(leaf.id, result)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <LeafSheet
        open={shownLeafId !== null}
        leaf={sheetLeaf}
        city={city}
        onClose={closeLeaf}
        onMeToo={(result) => sheetLeaf && updateLeaf(sheetLeaf.id, result)}
      />

      <Sheet open={planting} onOpenChange={setPlanting} title={t("City.plantCta")} titleHidden>
        <PlantLeafForm
          cities={cities}
          citySlug={plantCity}
          onCityChange={(c) => setPlantCity(c.slug)}
          // Leaves are published at once: show the new one on this tree right away.
          onPlanted={(c) => c.slug === city.slug && refresh()}
          variant="plain"
        />
      </Sheet>
    </Container>
  );
}
