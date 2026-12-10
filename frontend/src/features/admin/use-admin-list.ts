"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/http";

/**
 * Loads one admin list (one status tab) and keeps it in state.
 * A 401 logs the admin out. `reload()` loads it again; `remove()` takes one row out of the list.
 */
export function useAdminList<T extends { id: string }>(load: () => Promise<T[]>, key: string, onUnauthorized: () => void) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load()
      .then((next) => !cancelled && setRows(next))
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) onUnauthorized();
        else setFailed(true);
      });
    return () => {
      cancelled = true;
    };
    // `load` is a new function each render; `key` says when the list really changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version, onUnauthorized]);

  return {
    rows,
    failed,
    reload: () => {
      setFailed(false);
      setVersion((n) => n + 1);
    },
    replace: (row: T) => setRows((list) => list?.map((r) => (r.id === row.id ? row : r)) ?? list),
    remove: (id: string) => setRows((list) => list?.filter((r) => r.id !== id) ?? list),
  };
}
