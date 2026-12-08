"use client";

import { useCallback, useEffect, useState } from "react";
import type { Leaf } from "@/lib/api/types";
import { listLeaves } from "./api";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; leaves: Leaf[] };

/** Loads a city's published leaves in the browser (each device sees its own "me too" state). */
export function useCityLeaves(citySlug: string) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listLeaves(citySlug)
      .then((leaves) => !cancelled && setState({ status: "ready", leaves }))
      .catch(() => !cancelled && setState({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [citySlug, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
