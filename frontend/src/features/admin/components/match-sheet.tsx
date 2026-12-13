"use client";

import { Globe, Link2, Loader2, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/http";
import type { AdminHelpRequest, AdminVolunteer } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { adminApi } from "../api";
import { ListFailed } from "./list-states";

interface Props {
  token: string;
  open: boolean;
  /** The request to connect. Stays set while the sheet slides away. */
  request: AdminHelpRequest | null;
  busy: boolean;
  onPick: (volunteer: AdminVolunteer) => void;
  onClose: () => void;
  onUnauthorized: () => void;
}

/** «مين بيقدر يساعد؟»: approved volunteers who offer the request's service, best first. */
export function MatchSheet({ token, open, request, busy, onPick, onClose, onUnauthorized }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const [state, setState] = useState<{ id: string; rows: AdminVolunteer[] | null; failed: boolean } | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  // Loads each time the sheet opens, so the list is fresh.
  const requestId = open ? (request?.id ?? null) : null;

  useEffect(() => {
    if (!requestId) return;
    let cancelled = false;
    adminApi
      .candidates(token, requestId)
      .then((rows) => !cancelled && setState({ id: requestId, rows, failed: false }))
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) onUnauthorized();
        else setState({ id: requestId, rows: null, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [token, requestId, attempt, onUnauthorized]);

  // Rows from an older request are not shown while the new ones load.
  const current = state && state.id === request?.id ? state : null;
  const service = request ? t(`Services.items.${request.service}.name`) : "";

  return (
    <Sheet open={open} onOpenChange={(open) => !open && onClose()} title={t("Admin.requests.candidatesTitle")}>
      <p className="text-sm leading-relaxed text-muted-foreground">{t("Admin.requests.candidatesHint", { service })}</p>
      <div className="mt-4">
        {current?.failed ? (
          <ListFailed message={t("Admin.actionError")} onRetry={() => {
              setState(null);
              setAttempt((n) => n + 1);
            }} />
        ) : !current?.rows ? (
          <div className="space-y-2" aria-busy>
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
        ) : current.rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            {t("Admin.requests.noCandidates")}
          </p>
        ) : (
          <ul className="space-y-2">
            {current.rows.map((v) => {
              const isCurrent = request?.volunteer?.id === v.id;
              return (
                <li key={v.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium"><bdi>{v.name}</bdi></p>
                    <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                      {v.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5" aria-hidden />
                          {localized(v.city.name, locale)}
                        </span>
                      )}
                      {v.online && (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="size-3.5" aria-hidden />
                          {t("Admin.volunteers.online")}
                        </span>
                      )}
                      <span>{t("Admin.volunteers.activeRequests", { count: v.activeRequests })}</span>
                    </p>
                    <p dir="auto" className="line-clamp-2 text-sm">{v.experience}</p>
                  </div>
                  {isCurrent ? (
                    <span className="shrink-0 text-xs text-muted-foreground">{t("Admin.requests.current")}</span>
                  ) : (
                    <Button
                      disabled={busy}
                      className="h-10 shrink-0 rounded-full px-4"
                      onClick={() => {
                        setPickedId(v.id);
                        onPick(v);
                      }}
                    >
                      {busy && pickedId === v.id ? <Loader2 className="animate-spin" aria-hidden /> : <Link2 aria-hidden />}
                      {t("Admin.requests.pick")}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
