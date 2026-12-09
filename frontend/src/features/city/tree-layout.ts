import type { Leaf, LeafKind } from "@/lib/api/types";

/** The tree is drawn on a 600 × 520 grid. The trunk stands at x = 300 and the crown is an oval above it. */
export const TREE = { width: 600, height: 520 } as const;
const CROWN = { cx: 300, cy: 205, rx: 250, ry: 170 };

/** The most leaves drawn on the tree. The rest are still in the list under it. */
export const MAX_TREE_LEAVES = 48;
/** Few leaves stay close to the middle of the crown, instead of being spread to its edge. */
const MIN_SPREAD = 14;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export interface TreeSpot {
  /** Position in % of the tree box, so the leaves scale with it. */
  left: number;
  top: number;
  /** Leaves on the sides lean outward, like on a real crown. */
  tilt: number;
}

/**
 * Spot number i of n on the crown, on a sunflower spiral: every leaf has its own place, none overlap,
 * and the same leaf always lands on the same spot.
 */
export function treeSpot(i: number, n: number): TreeSpot {
  const spread = Math.max(n, MIN_SPREAD);
  const r = Math.sqrt((i + 0.5) / spread) * 0.92;
  const angle = i * GOLDEN_ANGLE;
  const x = CROWN.cx + Math.cos(angle) * r * CROWN.rx;
  const y = CROWN.cy + Math.sin(angle) * r * CROWN.ry;
  return {
    left: (x / TREE.width) * 100,
    top: (y / TREE.height) * 100,
    tilt: Math.round(((x - CROWN.cx) / CROWN.rx) * 35),
  };
}

/** How a leaf is drawn: a need that got solved opens into a flower. */
export function drawnKind(leaf: Pick<Leaf, "kind" | "resolved">): LeafKind {
  return leaf.resolved ? "better" : leaf.kind;
}

/** Leaves with more "me too" grow a little (up to +30%). */
export function leafScale(meTooCount: number): number {
  return 1 + Math.min(meTooCount, 10) * 0.03;
}
