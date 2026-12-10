"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/http";
import type { AdminHelpRequest, HelpRequestStatus } from "@/lib/api/types";
import { adminApi, type RequestPatch } from "../api";
import { useAdminList } from "../use-admin-list";
import { AdminRequestCard } from "./admin-request-card";
import { DeleteConfirm } from "./delete-confirm";
import { ListEmpty, ListFailed, ListLoading } from "./list-states";
import { MatchSheet } from "./match-sheet";

interface Props {
  token: string;
  status: HelpRequestStatus;
  onUnauthorized: () => void;
  onChanged: () => void;
}

/** The requests of one status tab. Matching happens in a sheet; a request that moves leaves the tab, with «تراجع». */
export function AdminRequestPanel({ token, status, onUnauthorized, onChanged }: Props) {
  const t = useTranslations("Admin");
  const list = useAdminList(() => adminApi.requests(token, status), `${token}:${status}`, onUnauthorized);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [matching, setMatching] = useState<AdminHelpRequest | null>(null);
  const [matchOpen, setMatchOpen] = useState(false);

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) onUnauthorized();
    else toast.error(t("actionError"));
  }

  async function update(r: AdminHelpRequest, patch: RequestPatch) {
    setBusyId(r.id);
    try {
      const updated = await adminApi.updateRequest(token, r.id, patch);
      onChanged();
      setMatchOpen(false);
      const statusChanged = updated.status !== r.status;
      if (updated.status === status) list.replace(updated);
      else list.remove(r.id);

      if (!statusChanged && !patch.volunteerId) {
        toast.success(t("noteSaved"));
        return;
      }
      const done = t(`requests.done.${updated.status}`, { name: updated.volunteer?.name ?? "" });
      // Undo puts back the status (and the volunteer) it had before.
      const before: RequestPatch = r.volunteer && r.status !== "new" ? { volunteerId: r.volunteer.id, status: r.status } : { status: r.status };
      toast.success(done, { action: { label: t("undo"), onClick: () => undo(r.id, before) } });
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  async function undo(id: string, before: RequestPatch) {
    try {
      await adminApi.updateRequest(token, id, before);
      onChanged();
      list.reload();
    } catch (error) {
      handleError(error);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setBusyId(deleteId);
    try {
      await adminApi.removeRequest(token, deleteId);
      list.remove(deleteId);
      onChanged();
      toast.success(t("requests.done.deleted"));
      setDeleteId(null);
    } catch (error) {
      handleError(error);
    } finally {
      setBusyId(null);
    }
  }

  if (list.failed) return <ListFailed message={t("requests.loadError")} onRetry={list.reload} />;
  if (!list.rows) return <ListLoading />;
  if (list.rows.length === 0) {
    return <ListEmpty message={t(status === "new" ? "requests.emptyNew" : "requests.empty")} />;
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.rows.map((r) => (
          <li key={r.id}>
            <AdminRequestCard
              request={r}
              busy={busyId === r.id}
              onUpdate={(patch) => void update(r, patch)}
              onMatch={() => {
                setMatching(r);
                setMatchOpen(true);
              }}
              onDelete={() => setDeleteId(r.id)}
            />
          </li>
        ))}
      </ul>
      <MatchSheet
        token={token}
        open={matchOpen}
        request={matching}
        busy={matching !== null && busyId === matching.id}
        onPick={(v) => matching && void update(matching, { volunteerId: v.id })}
        onClose={() => setMatchOpen(false)}
        onUnauthorized={onUnauthorized}
      />
      <DeleteConfirm
        open={deleteId !== null}
        busy={busyId !== null && busyId === deleteId}
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
        title={t("requests.deleteTitle")}
        body={t("requests.deleteBody")}
      />
    </>
  );
}
