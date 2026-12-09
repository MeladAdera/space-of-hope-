import { cacheLife } from "next/cache";
import { http } from "@/lib/api/http";
import type { FeaturedLeaf } from "@/lib/api/types";

/** 3 examples for the home page. Empty when the API fails: the page still works without them. */
export async function getFeaturedLeaves(): Promise<FeaturedLeaf[]> {
  "use cache";
  cacheLife("minutes");
  try {
    return await http<FeaturedLeaf[]>("/leaves/featured");
  } catch {
    return [];
  }
}
