import type { Leaf, LeafKind } from "@/lib/api/types";

/**
 * The paper-leaf look, shared by the plant form and the home page's leaf cards.
 * The surface takes the colour of the leaf's kind. Its text colour is the kind's colour too: the veins use it,
 * and the content inside sets its own text colour.
 */
export const LEAF_SURFACE: Record<LeafKind, string> = {
  wish: "bg-[color-mix(in_oklab,var(--leaf-soft)_30%,var(--card))] text-wish",
  need: "bg-[color-mix(in_oklab,#e6d9a8_38%,var(--card))] text-need",
  better:
    "bg-[color-mix(in_oklab,var(--leaf-soft)_10%,var(--card))] text-better",
};

/** Leaf shape: two round corners and two tight ones, on a diagonal. */
export const LEAF_SHAPE = "rounded-[3.5rem_1rem] border shadow-sm";

/** How a leaf is drawn: a need that got solved opens into a flower. */
export function drawnKind(leaf: Pick<Leaf, "kind" | "resolved">): LeafKind {
  return leaf.resolved ? "better" : leaf.kind;
}
