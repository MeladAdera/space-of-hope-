import { http } from "@/lib/api/http";
import type { FeaturedLeaf } from "@/lib/api/types";

/**
 * One published leaf with its city, for a shared leaf link's preview. Server only.
 * null when it is missing, not published, or the API fails: the page then shows the city's own preview.
 */
export async function getLeaf(id: string): Promise<FeaturedLeaf | null> {
  try {
    return await http<FeaturedLeaf>(`/leaves/${encodeURIComponent(id)}`, { cache: "no-store" });
  } catch {
    return null;
  }
}
