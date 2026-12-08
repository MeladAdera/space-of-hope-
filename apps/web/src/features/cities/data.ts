import { cacheLife } from "next/cache";
import { ApiError, http } from "@/lib/api/http";
import type { City } from "@/lib/api/types";

// Cities change rarely, so the server caches them for an hour.

export async function getCities(): Promise<City[]> {
  "use cache";
  cacheLife("hours");
  return http<City[]>("/cities");
}

/** null when the city does not exist. */
export async function getCity(slug: string): Promise<City | null> {
  "use cache";
  cacheLife("hours");
  try {
    return await http<City>(`/cities/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
