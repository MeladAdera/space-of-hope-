import type { LocalizedText } from '../cities/city.types.js';

/** The 8 free services. The same keys as frontend/src/features/services/data.ts. */
export const SERVICE_KINDS = [
  'health',
  'mind',
  'learn',
  'legal',
  'work',
  'home',
  'language',
  'tech',
] as const;
export type ServiceKind = (typeof SERVICE_KINDS)[number];

export const VOLUNTEER_STATUSES = [
  'pending',
  'approved',
  'paused',
  'rejected',
] as const;
export type VolunteerStatus = (typeof VOLUNTEER_STATUSES)[number];

export const HELP_REQUEST_STATUSES = [
  'new',
  'matched',
  'done',
  'closed',
] as const;
export type HelpRequestStatus = (typeof HELP_REQUEST_STATUSES)[number];

type CityRef = { slug: string; name: LocalizedText };

export interface NewVolunteer {
  services: ServiceKind[];
  name: string;
  citySlug: string | null;
  online: boolean;
  contact: string;
  experience: string;
  availability: string | null;
  authorHash: string;
}

export interface NewHelpRequest {
  service: ServiceKind;
  citySlug: string;
  body: string;
  contact: string;
  authorHash: string;
}

/** A volunteer, as the admin page sees it. */
export interface AdminVolunteerDto {
  id: string;
  services: ServiceKind[];
  name: string;
  city: CityRef | null;
  online: boolean;
  contact: string;
  experience: string;
  availability: string | null;
  status: VolunteerStatus;
  adminNote: string | null;
  /** How many requests are connected to them right now (status "matched"). */
  activeRequests: number;
  createdAt: Date;
  reviewedAt: Date | null;
}

/** A help request, as the admin page sees it, with the connected volunteer when there is one. */
export interface AdminHelpRequestDto {
  id: string;
  service: ServiceKind;
  city: CityRef;
  body: string;
  contact: string;
  status: HelpRequestStatus;
  adminNote: string | null;
  volunteer: { id: string; name: string; contact: string } | null;
  createdAt: Date;
  matchedAt: Date | null;
  closedAt: Date | null;
}
