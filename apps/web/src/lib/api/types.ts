/** Mirrors the API's response shapes (apps/api/src/modules/**\/*.types.ts). */

export const LEAF_KINDS = ['wish', 'need', 'better'] as const;
export type LeafKind = (typeof LEAF_KINDS)[number];

export const LEAF_STATUSES = ['pending', 'published', 'rejected'] as const;
export type LeafStatus = (typeof LEAF_STATUSES)[number];

/** { ar: "حلب", en?: "Aleppo" }. Arabic is always there. */
export type LocalizedText = { ar: string } & Partial<Record<string, string>>;

export interface City {
  slug: string;
  name: LocalizedText;
}

export interface Leaf {
  id: string;
  kind: LeafKind;
  body: string;
  displayName: string | null;
  isExample: boolean;
  meTooCount: number;
  resolved: boolean;
  createdAt: string;
  meToo: boolean;
}

/** A published example for the home page, with its city. */
export interface FeaturedLeaf extends Omit<Leaf, 'meToo'> {
  city: City;
}

export interface AdminLeaf extends Omit<Leaf, 'meToo'> {
  status: LeafStatus;
  city: City;
  reviewedAt: string | null;
}

export interface NewLeaf {
  citySlug: string;
  kind: LeafKind;
  body: string;
  displayName?: string;
  website?: string;
}

export interface MeTooResult {
  meToo: boolean;
  meTooCount: number;
}

export const LEAF_BODY_MIN = 10;
export const LEAF_BODY_MAX = 280;
export const DISPLAY_NAME_MAX = 40;
