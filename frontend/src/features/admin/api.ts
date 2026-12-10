import { http } from "@/lib/api/http";
import type {
  AdminHelpRequest,
  AdminLeaf,
  AdminVolunteer,
  HelpRequestStatus,
  LeafStatus,
  VolunteerStatus,
} from "@/lib/api/types";

export interface LeafPatch {
  /** "pending" sends a leaf back to review (used by «تراجع»). */
  status?: LeafStatus;
  resolved?: boolean;
}

export interface VolunteerPatch {
  status?: VolunteerStatus;
  /** An empty note clears it. */
  adminNote?: string;
}

export interface RequestPatch {
  /** "new" takes the volunteer off again (used by «تراجع» and «ألغِ الوصل»). */
  status?: HelpRequestStatus;
  /** Connects an approved volunteer who offers the service; alone, it marks a new request "matched". */
  volunteerId?: string;
  adminNote?: string;
}

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
const get = <T,>(token: string, path: string) => http<T>(path, { headers: auth(token), cache: "no-store" });

export const adminApi = {
  /** Resolves when the token is right; throws ApiError 401 when it is wrong. */
  checkToken: (token: string) =>
    http<void>("/admin/session", { headers: auth(token), cache: "no-store" }),

  /** How many leaves each tab has. */
  counts: (token: string) =>
    http<Record<LeafStatus, number>>("/admin/leaves/counts", { headers: auth(token), cache: "no-store" }),

  list: (token: string, status: LeafStatus) =>
    http<AdminLeaf[]>(`/admin/leaves?status=${status}`, {
      headers: auth(token),
      cache: "no-store",
    }),

  update: (token: string, id: string, patch: LeafPatch) =>
    http<AdminLeaf>(`/admin/leaves/${id}`, { method: "PATCH", body: patch, headers: auth(token) }),

  remove: (token: string, id: string) =>
    http<void>(`/admin/leaves/${id}`, { method: "DELETE", headers: auth(token) }),

  // ---------- Free services ----------

  volunteers: (token: string, status: VolunteerStatus) =>
    get<AdminVolunteer[]>(token, `/admin/volunteers?status=${status}`),

  volunteerCounts: (token: string) => get<Record<VolunteerStatus, number>>(token, "/admin/volunteers/counts"),

  updateVolunteer: (token: string, id: string, patch: VolunteerPatch) =>
    http<AdminVolunteer>(`/admin/volunteers/${id}`, { method: "PATCH", body: patch, headers: auth(token) }),

  removeVolunteer: (token: string, id: string) =>
    http<void>(`/admin/volunteers/${id}`, { method: "DELETE", headers: auth(token) }),

  requests: (token: string, status: HelpRequestStatus) =>
    get<AdminHelpRequest[]>(token, `/admin/requests?status=${status}`),

  requestCounts: (token: string) => get<Record<HelpRequestStatus, number>>(token, "/admin/requests/counts"),

  /** Approved volunteers who could take this request, best first. */
  candidates: (token: string, id: string) => get<AdminVolunteer[]>(token, `/admin/requests/${id}/candidates`),

  updateRequest: (token: string, id: string, patch: RequestPatch) =>
    http<AdminHelpRequest>(`/admin/requests/${id}`, { method: "PATCH", body: patch, headers: auth(token) }),

  removeRequest: (token: string, id: string) =>
    http<void>(`/admin/requests/${id}`, { method: "DELETE", headers: auth(token) }),
};
