import type { LocalizedText } from '../cities/city.types.js';

export const LEAF_KINDS = ['wish', 'need', 'better'] as const;
export type LeafKind = (typeof LEAF_KINDS)[number];

export const LEAF_STATUSES = ['pending', 'published', 'rejected'] as const;
export type LeafStatus = (typeof LEAF_STATUSES)[number];

/** A published leaf, as visitors see it. */
export interface PublicLeafDto {
  id: string;
  kind: LeafKind;
  body: string;
  displayName: string | null;
  isExample: boolean;
  meTooCount: number;
  resolved: boolean;
  createdAt: Date;
  /** True when this device already pressed "me too". */
  meToo: boolean;
}

/** A leaf shown on the home page, with its city. */
export interface FeaturedLeafDto extends Omit<PublicLeafDto, 'meToo'> {
  city: { slug: string; name: LocalizedText };
}

/** A leaf with the extra fields the admin page needs. */
export interface AdminLeafDto extends Omit<PublicLeafDto, 'meToo'> {
  status: LeafStatus;
  city: { slug: string; name: LocalizedText };
  reviewedAt: Date | null;
}

export interface NewLeaf {
  citySlug: string;
  kind: LeafKind;
  body: string;
  displayName: string | null;
  authorHash: string;
}
