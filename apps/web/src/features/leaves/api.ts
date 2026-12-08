import { http } from "@/lib/api/http";
import type { Leaf, LeafStatus, MeTooResult, NewLeaf } from "@/lib/api/types";
import { voterHeaders } from "@/lib/voter-id";

// Browser-only calls: they send this device's anonymous id.

export const listLeaves = (citySlug: string) =>
  http<Leaf[]>(`/cities/${encodeURIComponent(citySlug)}/leaves`, {
    headers: voterHeaders(),
    cache: "no-store",
  });

export const plantLeaf = (leaf: NewLeaf) =>
  http<{ id: string; status: LeafStatus }>("/leaves", {
    method: "POST",
    body: leaf,
    headers: voterHeaders(),
  });

export const setMeToo = (leafId: string, on: boolean) =>
  http<MeTooResult>(`/leaves/${leafId}/me-too`, {
    method: on ? "POST" : "DELETE",
    headers: voterHeaders(),
  });
