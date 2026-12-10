/** Mirrors the API's response shapes (backend/src/modules/**\/*.types.ts). */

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

// ---------- Free services ----------

/** The 8 free services (backend: free-services.types.ts). */
export const SERVICE_KINDS = ['health', 'mind', 'learn', 'legal', 'work', 'home', 'language', 'tech'] as const;
export type ServiceKind = (typeof SERVICE_KINDS)[number];

export const VOLUNTEER_STATUSES = ['pending', 'approved', 'paused', 'rejected'] as const;
export type VolunteerStatus = (typeof VOLUNTEER_STATUSES)[number];

export const HELP_REQUEST_STATUSES = ['new', 'matched', 'done', 'closed'] as const;
export type HelpRequestStatus = (typeof HELP_REQUEST_STATUSES)[number];

export interface NewVolunteer {
  services: ServiceKind[];
  name: string;
  citySlug?: string;
  online: boolean;
  contact: string;
  experience: string;
  availability?: string;
  consent: true;
  website?: string;
}

export interface NewHelpRequest {
  service: ServiceKind;
  citySlug: string;
  body: string;
  contact: string;
  consent: true;
  website?: string;
}

export interface AdminVolunteer {
  id: string;
  services: ServiceKind[];
  name: string;
  city: City | null;
  online: boolean;
  contact: string;
  experience: string;
  availability: string | null;
  status: VolunteerStatus;
  adminNote: string | null;
  activeRequests: number;
  createdAt: string;
  reviewedAt: string | null;
}

export interface AdminHelpRequest {
  id: string;
  service: ServiceKind;
  city: City;
  body: string;
  contact: string;
  status: HelpRequestStatus;
  adminNote: string | null;
  volunteer: { id: string; name: string; contact: string } | null;
  createdAt: string;
  matchedAt: string | null;
  closedAt: string | null;
}

export const VOLUNTEER_NAME_MIN = 2;
export const VOLUNTEER_NAME_MAX = 60;
export const EXPERIENCE_MIN = 10;
export const EXPERIENCE_MAX = 400;
export const AVAILABILITY_MAX = 100;
export const HELP_BODY_MIN = 20;
export const HELP_BODY_MAX = 500;
export const CONTACT_MAX = 100;
