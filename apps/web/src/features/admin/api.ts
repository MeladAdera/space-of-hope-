import { http } from "@/lib/api/http";
import type { AdminLeaf, LeafStatus } from "@/lib/api/types";

export interface LeafPatch {
  status?: Exclude<LeafStatus, "pending">;
  resolved?: boolean;
}

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export const adminApi = {
  /** Resolves when the token is right; throws ApiError 401 when it is wrong. */
  checkToken: (token: string) =>
    http<void>("/admin/session", { headers: auth(token), cache: "no-store" }),

  list: (token: string, status: LeafStatus) =>
    http<AdminLeaf[]>(`/admin/leaves?status=${status}`, {
      headers: auth(token),
      cache: "no-store",
    }),

  update: (token: string, id: string, patch: LeafPatch) =>
    http<AdminLeaf>(`/admin/leaves/${id}`, { method: "PATCH", body: patch, headers: auth(token) }),

  remove: (token: string, id: string) =>
    http<void>(`/admin/leaves/${id}`, { method: "DELETE", headers: auth(token) }),
};
