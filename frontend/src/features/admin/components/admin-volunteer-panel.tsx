"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/http";
import type { AdminVolunteer, VolunteerStatus } from "@/lib/api/types";
import { adminApi, type VolunteerPatch } from "../api";
import { useAdminList } from "../use-admin-list";
import { AdminVolunteerCard } from "./admin-volunteer-card";
import { DeleteConfirm } from "./delete-confirm";
import { ListEmpty, ListFailed, ListLoading } from "./list-states";

interface Props {
  token: string;
  status: VolunteerStatus;
  onUnauthorized: () => void;
  /** Called after any change, so the counts can update. */
  onChanged: () => void;
}

/** The volunteers of one status tab, as cards. A volunteer that moves leaves the tab, with «تراجع». */
export function AdminVolunteerPanel({ token, status, onUnauthorized, onChanged }: Props) {
  const t = useTranslations("Admin");
  const list = useAdminList(() => adminApi.volunteers(token, status), `${token}:${status}`, onUnauthorized);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) onUnauthorized();
    else toast.error(t("actionError"));
  }

  async function update(v: AdminVolunteer, patch: VolunteerPatch) {
    setBusyId(v.id);
    try {
      const updated = await adminApi.updateVolunteer(token, v.id, patch);
      onChanged();
      if (updated.status === status) {
        list.replace(updated);
        toast.success(t("noteSaved"));
        return;
      }
      list.remove(v.id);
      toast.success(t(`volunteers.done.${updated.status}`, { name: v.name }), {
        action: { label: t("undo"), onClick: () => undo(v) },
      });
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  /** «تراجع»: puts the volunteer back in this tab. */
  async function undo(v: AdminVolunteer) {
    try {
      await adminApi.updateVolunteer(token, v.id, { status });
      onChanged();
      list.reload();
      toast(t(`volunteers.done.${status}`, { name: v.name }));
    } catch (error) {
      handleError(error);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setBusyId(deleteId);
    try {
      await adminApi.removeVolunteer(token, deleteId);
      list.remove(deleteId);
      onChanged();
      toast.success(t("volunteers.done.deleted"));
      setDeleteId(null);
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  if (list.failed) return <ListFailed message={t("volunteers.loadError")} onRetry={list.reload} />;
  if (!list.rows) return <ListLoading />;
  if (list.rows.length === 0) {
    return <ListEmpty message={t(status === "pending" ? "volunteers.emptyPending" : "volunteers.empty")} />;
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.rows.map((v) => (
          <li key={v.id}>
            <AdminVolunteerCard
              volunteer={v}
              busy={busyId === v.id}
              onUpdate={(patch) => void update(v, patch)}
              onDelete={() => setDeleteId(v.id)}
            />
          </li>
        ))}
      </ul>
      <DeleteConfirm
        open={deleteId !== null}
        busy={busyId !== null && busyId === deleteId}
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
        title={t("volunteers.deleteTitle")}
        body={t("volunteers.deleteBody")}
      />
    </>
  );
}
