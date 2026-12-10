"use client";

import { useTranslations } from "next-intl";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import type { Leaf, LeafKind } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { drawnKind } from "@/features/leaves/leaf-look";
import { leafScale, MAX_TREE_LEAVES, TREE, treeSpot } from "../tree-layout";
import "../city.css";

export type Filter = LeafKind | "all";

interface Props {
  /** null while the leaves load. */
  leaves: Leaf[] | null;
  filter: Filter;
  selectedId: string | null;
  onSelect: (leaf: Leaf) => void;
  className?: string;
}

/**
 * The city's tree: every published leaf hangs on the crown as its drawing (leaf, bud or flower).
 * Each leaf is a button that opens it. Leaves outside the chosen filter fade back.
 */
export function CityTree({ leaves, filter, selectedId, onSelect, className }: Props) {
  const t = useTranslations();
  const shown = leaves?.slice(0, MAX_TREE_LEAVES) ?? [];

  return (
    <div className={cn("relative mx-auto", className)} style={{ aspectRatio: `${TREE.width} / ${TREE.height}` }}>
      <TreeDrawing loading={leaves === null} />

      {leaves?.length === 0 && (
        <p className="absolute inset-x-[22%] top-[30%] rounded-2xl bg-card/85 px-4 py-3 text-center text-sm text-muted-foreground shadow-xs backdrop-blur-sm sm:text-base">
          {t("City.emptyTree")}
        </p>
      )}

      {shown.length > 0 && (
        <ul role="list" aria-label={t("City.treeLabel", { count: leaves?.length ?? 0 })}>
          {shown.map((leaf, i) => {
            const spot = treeSpot(i, shown.length);
            const kind = drawnKind(leaf);
            const dimmed = filter !== "all" && leaf.kind !== filter;
            return (
              <li
                key={leaf.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 animate-in fill-mode-both duration-700 fade-in zoom-in-0 motion-reduce:animate-none"
                style={{ left: `${spot.left}%`, top: `${spot.top}%`, animationDelay: `${200 + i * 45}ms` }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(leaf)}
                  aria-label={t("City.leafButton", { kind: t(`LeafKind.${leaf.kind}`), body: leaf.body })}
                  aria-haspopup="dialog"
                  className={cn(
                    "flex size-12 items-center justify-center rounded-full transition-[opacity,scale,background-color] duration-500 hover:bg-card/70 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:size-14 lg:size-16",
                    dimmed && "opacity-25",
                    selectedId === leaf.id && "bg-card ring-2 ring-leaf",
                  )}
                  style={{ scale: dimmed ? 0.85 : leafScale(leaf.meTooCount) }}
                >
                  <span className="leaf-sway block size-[78%]" style={{ animationDelay: `${-(i * 0.53) % 3.4}s` }}>
                    <KindIcon kind={kind} className="size-full drop-shadow-[0_3px_4px_rgb(11_51_34/0.18)]" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The trunk, branches and a soft crown shape behind the leaves. Drawn even when the tree is empty. */
function TreeDrawing({ loading }: { loading: boolean }) {
  return (
    <svg viewBox={`0 0 ${TREE.width} ${TREE.height}`} className="absolute inset-0 size-full" aria-hidden>
      {/* Crown: a few soft, overlapping circles. */}
      <g fill="var(--sage)" opacity={0.45} className={cn(loading && "animate-pulse")}>
        <circle cx="300" cy="190" r="150" />
        <circle cx="160" cy="235" r="110" />
        <circle cx="440" cy="235" r="110" />
        <circle cx="225" cy="120" r="100" />
        <circle cx="380" cy="125" r="100" />
        <circle cx="300" cy="300" r="95" />
      </g>
      {/* Trunk and branches. */}
      <g fill="none" stroke="var(--secondary-foreground)" strokeLinecap="round" opacity={0.55}>
        <path d="M300 512C298 450 304 400 300 330" strokeWidth="14" />
        <path d="M300 400C270 370 230 340 190 300M302 380C335 350 370 325 410 290M300 345C290 300 280 260 270 215M302 340C318 300 330 260 335 220" strokeWidth="6" />
      </g>
      {/* The ground. */}
      <path d="M200 514C250 506 350 506 400 514" stroke="var(--border)" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}
