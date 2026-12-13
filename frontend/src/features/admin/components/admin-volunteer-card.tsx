"use client";

import { Check, Globe, MapPin, Pause, RotateCcw, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AdminVolunteer, VolunteerStatus } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { VolunteerPatch } from "../api";
import { timeAgo } from "../time-ago";
import { AdminNote } from "./admin-note";
import { ContactLinks } from "./contact-links";
import { ServiceChips } from "./service-chips";

/** Which statuses a volunteer can move to from each tab, main action first. */
const MOVES: Record<VolunteerStatus, VolunteerStatus[]> = {
  pending: ["approved", "rejected"],
  approved: ["paused", "rejected"],
  paused: ["approved", "rejected"],
  rejected: ["approved", "pending"],
};

const MOVE_ICON = { approved: Check, rejected: X, paused: Pause, pending: RotateCcw };

interface Props {
  volunteer: AdminVolunteer;
  busy: boolean;
  onUpdate: (patch: VolunteerPatch) => void;
  onDelete: () => void;
}

/** One volunteer to check: what they offer, where, their experience, how to reach them, and the decision. */
export function AdminVolunteerCard({ volunteer: v, busy, onUpdate, onDelete }: Props) {
  const t = useTranslations("Admin");
  const locale = useLocale();

  return (
    <article aria-busy={busy || undefined} className="flex h-full flex-col gap-4 rounded-[24px] border bg-card p-5">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-medium"><bdi>{v.name}</bdi></h3>
        <time dateTime={v.createdAt} className="ms-auto text-xs text-muted-foreground">
          {timeAgo(v.createdAt, locale)}
        </time>
      </header>

      <ServiceChips services={v.services} />

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {v.city && (
          <li className="inline-flex items-center gap-1">
            <MapPin className="size-4 text-leaf" aria-hidden />
            {t("volunteers.inCity", { city: localized(v.city.name, locale) })}
          </li>
        )}
        {v.online && (
          <li className="inline-flex items-center gap-1">
            <Globe className="size-4 text-leaf" aria-hidden />
            {t("volunteers.online")}
          </li>
        )}
        {v.status === "approved" && <li>{t("volunteers.activeRequests", { count: v.activeRequests })}</li>}
      </ul>

      <p dir="auto" className="leading-relaxed whitespace-pre-line">{v.experience}</p>
      {v.availability && <p className="text-sm text-muted-foreground">{t("volunteers.availability", { value: v.availability })}</p>}

      <div className="rounded-2xl bg-secondary/50 p-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">{t("volunteers.contactTitle")}</p>
        <ContactLinks contact={v.contact} />
      </div>

      <AdminNote value={v.adminNote} busy={busy} onSave={(adminNote) => onUpdate({ adminNote })} />

      <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
        {MOVES[v.status].map((to, i) => {
          const Icon = MOVE_ICON[to];
          return (
            <Button
              key={to}
              variant={i === 0 ? "default" : "outline"}
              disabled={busy}
              className={cn("h-11 flex-1 rounded-full")}
              onClick={() => onUpdate({ status: to })}
            >
              <Icon aria-hidden />
              {t(`volunteers.to.${to}`)}
            </Button>
          );
        })}
      </div>
      <Button
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={onDelete}
        className="-mt-2 self-end text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 aria-hidden />
        {t("delete")}
      </Button>
    </article>
  );
}
