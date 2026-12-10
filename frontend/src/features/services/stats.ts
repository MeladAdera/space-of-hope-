import { cacheLife } from "next/cache";
import { http } from "@/lib/api/http";

/** How many checked volunteers there are. Server only, cached for a few minutes. 0 when the API fails. */
export async function getServiceStats(): Promise<{ volunteers: number }> {
  "use cache";
  cacheLife("minutes");
  try {
    return await http<{ volunteers: number }>("/services/stats");
  } catch {
    return { volunteers: 0 };
  }
}
