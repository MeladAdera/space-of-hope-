import type { LeafKind } from "@/lib/api/types";

/** The search parameter that opens one leaf on its city page: /aleppo?leaf=<id>. */
export const LEAF_PARAM = "leaf";

/** The link to one leaf: its city's tree, with that leaf open. */
export function leafPath(citySlug: string, leafId: string): string {
  return `/${citySlug}?${LEAF_PARAM}=${encodeURIComponent(leafId)}`;
}

/** The link preview for a leaf: one fixed image per kind (made by docs/design/logo/make-images.cjs). */
export function leafPreviewImage(kind: LeafKind): string {
  return `/og-leaf-${kind}.png`;
}
