"use client";

import { RotateCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogoMark } from "@/components/layout/logo-mark";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/http";
import type { AdminLeaf, LeafStatus } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { useMediaQuery } from "@/lib/use-media-query";
import { adminApi, type LeafPatch } from "../api";
import { AdminLeafCard } from "./admin-leaf-card";
import { AdminLeafRow } from "./admin-leaf-row";
import { DeleteConfirm } from "./delete-confirm";

interface Props {
  token: string;
  status: LeafStatus;
  onUnauthorized: () => void;
  /** Called after any change, so the tab counts can update. */
  onChanged: () => void;
}

/**
 * The leaves of one tab. Phone and tablet: big cards. Desktop: a list and a reading pane.
 * A leaf that moves to another status leaves this list, and a toast offers «تراجع».
 */
export function AdminLeafPanel({ token, status, onUnauthorized, onChanged }: Props) {
  const t = useTranslations("Admin");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const [leaves, setLeaves] = useState<AdminLeaf[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // The pane shows the chosen leaf, or the first one when none is chosen (or it just left).
  const selected = leaves?.find((leaf) => leaf.id === selectedId) ?? leaves?.[0] ?? null;

  useEffect(() => {
    let cancelled = false;
    adminApi
      .list(token, status)
      .then((rows) => !cancelled && setLeaves(rows))
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) onUnauthorized();
        else setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [token, status, reload, onUnauthorized]);

  function retry() {
    setFailed(false);
    setLeaves(null);
    setReload((n) => n + 1);
  }

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) onUnauthorized();
    else toast.error(t("actionError"));
  }

  /** Takes a leaf out of the list; the pane moves on to the next one. */
  function removeRow(id: string) {
    setLeaves((rows) => {
      if (!rows) return rows;
      const index = rows.findIndex((row) => row.id === id);
      const rest = rows.filter((row) => row.id !== id);
      setSelectedId(rest[Math.min(index, rest.length - 1)]?.id ?? null);
      return rest;
    });
  }

  async function update(leaf: AdminLeaf, patch: LeafPatch) {
    setBusyId(leaf.id);
    try {
      const updated = await adminApi.update(token, leaf.id, patch);
      if (updated.status === status) {
        setLeaves((rows) => rows?.map((row) => (row.id === leaf.id ? updated : row)) ?? rows);
      } else {
        removeRow(leaf.id);
      }
      onChanged();

      const city = localized(leaf.city.name, locale);
      if (patch.status) {
        // The leaf left this tab: offer to send it back.
        toast.success(t(`done.${patch.status}`, { city }), {
          action: { label: t("undo"), onClick: () => undo(leaf.id, city) },
        });
      } else {
        toast.success(t(updated.resolved ? "done.resolved" : "done.unresolved"));
      }
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  /** «تراجع»: puts the leaf back in this tab's status. */
  async function undo(id: string, city: string) {
    try {
      await adminApi.update(token, id, { status });
      onChanged();
      setReload((n) => n + 1);
      toast(t(`done.${status}`, { city }));
    } catch (error) {
      handleError(error);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setBusyId(deleteId);
    try {
      await adminApi.remove(token, deleteId);
      removeRow(deleteId);
      onChanged();
      toast.success(t("done.deleted"));
      setDeleteId(null);
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  // Desktop shortcuts: ↑ ↓ move through the list, P publishes, R rejects.
  // e.code is the key's place, so it works with an Arabic keyboard too.
  useEffect(() => {
    if (!desktop || !leaves?.length || !selected) return;
    const list = leaves;
    const current = selected;

    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || deleteId || busyId) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, [role=dialog], [role=tablist]")) return;

      const index = list.findIndex((leaf) => leaf.id === current.id);
      const move = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      if (move) {
        event.preventDefault();
        const next = list[Math.max(0, Math.min(list.length - 1, index + move))];
        setSelectedId(next.id);
        document.querySelector<HTMLElement>(`[data-leaf-id="${next.id}"]`)?.focus();
      } else if (event.code === "KeyP" && current.status !== "published") {
        void update(current, { status: "published" });
      } else if (event.code === "KeyR" && current.status !== "rejected") {
        void update(current, { status: "rejected" });
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const confirm = (
    <DeleteConfirm
      open={deleteId !== null}
      busy={busyId !== null && busyId === deleteId}
      onConfirm={confirmDelete}
      onClose={() => setDeleteId(null)}
    />
  );

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed p-10 text-center">
        <p className="text-muted-foreground">{t("loadError")}</p>
        <Button variant="outline" className="h-11 rounded-full px-6" onClick={retry}>
          <RotateCw aria-hidden />
          {tc("tryAgain")}
        </Button>
      </div>
    );
  }

  if (leaves === null) {
    return (
      <div aria-busy className="grid gap-3 md:grid-cols-2 lg:grid-cols-[minmax(0,24rem)_1fr]">
        <Skeleton className="h-48 rounded-[24px]" />
        <Skeleton className="h-48 rounded-[24px] lg:h-80" />
      </div>
    );
  }

  if (leaves.length === 0) {
    return status === "pending" ? (
      <div className="flex flex-col items-center gap-3 rounded-[24px] border border-dashed px-6 py-14 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-secondary">
          <LogoMark size={52} />
        </span>
        <p className="mt-2 font-heading text-2xl font-medium">{t("pendingEmptyTitle")}</p>
        <p className="text-muted-foreground">{t("pendingEmptyBody")}</p>
      </div>
    ) : (
      <p className="rounded-[24px] border border-dashed p-10 text-center text-muted-foreground">{t("empty")}</p>
    );
  }

  const cardProps = (leaf: AdminLeaf) => ({
    leaf,
    busy: busyId === leaf.id,
    onUpdate: (patch: LeafPatch) => void update(leaf, patch),
    onDelete: () => setDeleteId(leaf.id),
  });

  if (desktop) {
    return (
      <div className="grid grid-cols-[minmax(0,24rem)_1fr] items-start gap-8">
        <div>
          <ul aria-label={t("listLabel")} className="max-h-[calc(100svh-15rem)] space-y-1 overflow-y-auto p-1">
            {leaves.map((leaf) => (
              <li key={leaf.id}>
                <AdminLeafRow
                  leaf={leaf}
                  selected={leaf.id === selected?.id}
                  onSelect={() => setSelectedId(leaf.id)}
                />
              </li>
            ))}
          </ul>
          <p className="mt-3 px-1 text-xs text-muted-foreground" dir="auto">
            {t("shortcuts")}
          </p>
        </div>

        <div className="sticky top-6" aria-live="polite">
          {selected ? (
            <AdminLeafCard
              key={selected.id}
              {...cardProps(selected)}
              size="pane"
              className="min-h-[26rem] animate-in duration-300 fade-in slide-in-from-bottom-1"
            />
          ) : (
            <p className="text-muted-foreground">{t("pickLeaf")}</p>
          )}
        </div>
        {confirm}
      </div>
    );
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {leaves.map((leaf) => (
          <li key={leaf.id}>
            <AdminLeafCard {...cardProps(leaf)} className="h-full" />
          </li>
        ))}
      </ul>
      {confirm}
    </>
  );
}
