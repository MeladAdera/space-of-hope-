"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/http";
import {
  HELP_REQUEST_STATUSES,
  LEAF_STATUSES,
  VOLUNTEER_STATUSES,
  type HelpRequestStatus,
  type LeafStatus,
  type VolunteerStatus,
} from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { adminApi } from "../api";
import { useAdminToken } from "../use-admin-token";
import { AdminLeafPanel } from "./admin-leaf-panel";
import { AdminLogin } from "./admin-login";
import { AdminRequestPanel } from "./admin-request-panel";
import { AdminVolunteerPanel } from "./admin-volunteer-panel";
import { StatusTabs } from "./status-tabs";

export function AdminApp() {
  const { token, ready, login, logout } = useAdminToken();

  if (!ready) return null;
  if (!token) return <AdminLogin onLogin={login} />;
  return <AdminPanel token={token} onLogout={logout} />;
}

type Section = "leaves" | "volunteers" | "requests";
const SECTIONS: Section[] = ["leaves", "volunteers", "requests"];

type Counts = {
  leaves: Record<LeafStatus, number> | null;
  volunteers: Record<VolunteerStatus, number> | null;
  requests: Record<HelpRequestStatus, number> | null;
};

/** The work waiting in each section: shown on the section switch. */
const waiting = (counts: Counts): Record<Section, number | null> => ({
  leaves: counts.leaves?.pending ?? null,
  volunteers: counts.volunteers?.pending ?? null,
  requests: counts.requests?.new ?? null,
});

function AdminPanel({ token, onLogout }: { token: string; onLogout: () => void }) {
  const t = useTranslations("Admin");
  const [section, setSection] = useState<Section>("leaves");
  const [counts, setCounts] = useState<Counts>({ leaves: null, volunteers: null, requests: null });

  const refreshCounts = useCallback(() => {
    const onError = (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) onLogout();
    };
    adminApi.counts(token).then((leaves) => setCounts((c) => ({ ...c, leaves }))).catch(onError);
    adminApi.volunteerCounts(token).then((volunteers) => setCounts((c) => ({ ...c, volunteers }))).catch(onError);
    adminApi.requestCounts(token).then((requests) => setCounts((c) => ({ ...c, requests }))).catch(onError);
  }, [token, onLogout]);

  useEffect(refreshCounts, [refreshCounts]);
  const todo = waiting(counts);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-medium sm:text-4xl">{t("title")}</h1>
        <Button variant="ghost" className="h-11 rounded-full px-4" onClick={onLogout}>
          <LogOut className="ltr:rotate-180" aria-hidden />
          {t("logout")}
        </Button>
      </div>

      {/* The section switch: leaves, volunteers, requests. Each section has its own status tabs. */}
      <div role="group" aria-label={t("sections.label")} className="grid grid-cols-3 gap-2 sm:flex">
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={section === s}
            onClick={() => setSection(s)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:px-5",
              section === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary",
            )}
          >
            {t(`sections.${s}`)}
            {!!todo[s] && (
              <span
                className={cn(
                  "min-w-6 rounded-full px-1.5 text-xs leading-6 tabular-nums",
                  section === s ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
                )}
              >
                {todo[s]}
              </span>
            )}
          </button>
        ))}
      </div>

      {section === "leaves" && (
        <StatusTabs statuses={LEAF_STATUSES} label={(s) => t(`tabs.${s}`)} counts={counts.leaves} waiting="pending">
          {(status) => <AdminLeafPanel token={token} status={status} onUnauthorized={onLogout} onChanged={refreshCounts} />}
        </StatusTabs>
      )}
      {section === "volunteers" && (
        <StatusTabs statuses={VOLUNTEER_STATUSES} label={(s) => t(`volunteers.tabs.${s}`)} counts={counts.volunteers} waiting="pending">
          {(status) => <AdminVolunteerPanel token={token} status={status} onUnauthorized={onLogout} onChanged={refreshCounts} />}
        </StatusTabs>
      )}
      {section === "requests" && (
        <StatusTabs statuses={HELP_REQUEST_STATUSES} label={(s) => t(`requests.tabs.${s}`)} counts={counts.requests} waiting="new">
          {(status) => <AdminRequestPanel token={token} status={status} onUnauthorized={onLogout} onChanged={refreshCounts} />}
        </StatusTabs>
      )}
    </div>
  );
}
