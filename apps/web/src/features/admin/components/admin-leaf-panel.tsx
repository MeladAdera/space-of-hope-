"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/http";
import type { AdminLeaf, LeafStatus } from "@/lib/api/types";
import { adminApi, type LeafPatch } from "../api";
import { AdminLeafCard } from "./admin-leaf-card";

interface Props {
  token: string;
  status: LeafStatus;
  onUnauthorized: () => void;
}

/** The leaves with one status. A leaf that moves to another status leaves this list. */
export function AdminLeafPanel({ token, status, onUnauthorized }: Props) {
  const t = useTranslations("Admin");
  const [leaves, setLeaves] = useState<AdminLeaf[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) onUnauthorized();
    else toast.error(t("actionError"));
  }

  useEffect(() => {
    let cancelled = false;
    adminApi
      .list(token, status)
      .then((rows) => !cancelled && setLeaves(rows))
      .catch((error: unknown) => {
        if (cancelled) return;
        setLeaves([]);
        if (error instanceof ApiError && error.status === 401) onUnauthorized();
        else toast.error(t("actionError"));
      });
    return () => {
      cancelled = true;
    };
  }, [token, status, onUnauthorized, t]);

  async function run(id: string, action: () => Promise<AdminLeaf | void>) {
    setBusyId(id);
    try {
      const updated = await action();
      setLeaves((rows) => {
        if (!rows) return rows;
        if (updated && updated.status === status) {
          return rows.map((row) => (row.id === id ? updated : row));
        }
        return rows.filter((row) => row.id !== id);
      });
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  if (leaves === null) {
    return (
      <div className="space-y-3" aria-busy>
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  if (leaves.length === 0) {
    return <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">{t("empty")}</p>;
  }

  return (
    <ul className="space-y-3">
      {leaves.map((leaf) => (
        <li key={leaf.id}>
          <AdminLeafCard
            leaf={leaf}
            busy={busyId === leaf.id}
            onUpdate={(patch: LeafPatch) => run(leaf.id, () => adminApi.update(token, leaf.id, patch))}
            onDelete={() => run(leaf.id, () => adminApi.remove(token, leaf.id))}
          />
        </li>
      ))}
    </ul>
  );
}
