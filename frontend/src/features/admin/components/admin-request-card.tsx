"use client";

import { Check, Link2, MapPin, RotateCcw, Trash2, Unlink, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SERVICE_ICON } from "@/features/services/data";
import type { AdminHelpRequest } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import type { RequestPatch } from "../api";
import { timeAgo } from "../time-ago";
import { AdminNote } from "./admin-note";
import { ContactLinks } from "./contact-links";

interface Props {
  request: AdminHelpRequest;
  busy: boolean;
  onUpdate: (patch: RequestPatch) => void;
  /** Opens «مين بيقدر يساعد؟». */
  onMatch: () => void;
  onDelete: () => void;
}

const BIG = "h-11 flex-1 rounded-full";

/**
 * One help request: what is needed, where, and who asked. Once matched, both sides get
 * a ready WhatsApp message with the other's contact, so the admin can connect them in two taps.
 */
export function AdminRequestCard({ request: r, busy, onUpdate, onMatch, onDelete }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const Icon = SERVICE_ICON[r.service];
  const service = t(`Services.items.${r.service}.name`);
  const city = localized(r.city.name, locale);
  const v = r.volunteer;

  return (
    <article aria-busy={busy || undefined} className="flex h-full flex-col gap-4 rounded-[24px] border bg-card p-5">
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="grid size-9 place-items-center rounded-full bg-secondary">
          <Icon className="size-5 text-better" aria-hidden />
        </span>
        <span className="font-medium">{service}</span>
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-4 text-leaf" aria-hidden />
          {city}
        </span>
        <time dateTime={r.createdAt} className="ms-auto text-xs text-muted-foreground">
          {timeAgo(r.createdAt, locale)}
        </time>
      </header>

      <p dir="auto" className="font-heading text-lg leading-loose whitespace-pre-line">{r.body}</p>

      <div className="rounded-2xl bg-secondary/50 p-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">{t("Admin.requests.requester")}</p>
        <ContactLinks
          contact={r.contact}
          message={v ? t("Admin.requests.toRequester", { service, volunteer: v.name, contact: v.contact }) : undefined}
        />
      </div>

      {v && (
        <div className="rounded-2xl border border-primary/30 p-3">
          <p className="mb-1 flex flex-wrap justify-between gap-2 text-sm font-medium">
            {t("Admin.requests.volunteer", { name: v.name })}
            {r.matchedAt && (
              <span className="text-xs font-normal text-muted-foreground">
                {t("Admin.requests.matchedAgo", { time: timeAgo(r.matchedAt, locale) })}
              </span>
            )}
          </p>
          <ContactLinks
            contact={v.contact}
            message={t("Admin.requests.toVolunteer", { volunteer: v.name, city, service, body: r.body, contact: r.contact })}
          />
        </div>
      )}

      <AdminNote value={r.adminNote} busy={busy} onSave={(adminNote) => onUpdate({ adminNote })} />

      <div className="mt-auto flex flex-wrap gap-2 border-t pt-4">
        {r.status === "new" && (
          <>
            <Button disabled={busy} className={BIG} onClick={onMatch}>
              <Link2 aria-hidden />
              {t("Admin.requests.match")}
            </Button>
            <Button variant="outline" disabled={busy} className={BIG} onClick={() => onUpdate({ status: "closed" })}>
              <X aria-hidden />
              {t("Admin.requests.close")}
            </Button>
          </>
        )}
        {r.status === "matched" && (
          <>
            <Button disabled={busy} className={BIG} onClick={() => onUpdate({ status: "done" })}>
              <Check aria-hidden />
              {t("Admin.requests.markDone")}
            </Button>
            <Button variant="outline" disabled={busy} className={BIG} onClick={onMatch}>
              <Link2 aria-hidden />
              {t("Admin.requests.rematch")}
            </Button>
            <Button variant="ghost" disabled={busy} className={BIG} onClick={() => onUpdate({ status: "new" })}>
              <Unlink aria-hidden />
              {t("Admin.requests.unmatch")}
            </Button>
          </>
        )}
        {(r.status === "done" || r.status === "closed") && (
          <Button variant="outline" disabled={busy} className={BIG} onClick={() => onUpdate({ status: "new" })}>
            <RotateCcw aria-hidden />
            {t("Admin.requests.reopen")}
          </Button>
        )}
      </div>
      <Button
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={onDelete}
        className="-mt-2 self-end text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 aria-hidden />
        {t("Admin.delete")}
      </Button>
    </article>
  );
}
