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

  /** Load again without the loading state, so the tree stays on screen (for example after planting). */
  const refresh = useCallback(() => setAttempt((n) => n + 1), []);

  /** Change one leaf in place (for example after "me too"). */
  const updateLeaf = useCallback((id: string, patch: Partial<Leaf>) => {
    setState((s) =>
      s.status === "ready"
        ? { ...s, leaves: s.leaves.map((leaf) => (leaf.id === id ? { ...leaf, ...patch } : leaf)) }
        : s,
    );
  }, []);

  return { state, retry, refresh, updateLeaf };
}
