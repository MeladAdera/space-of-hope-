"use client";

import { Check, Flower2, Loader2, Sprout, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import type { AdminLeaf } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import type { LeafPatch } from "../api";
import { timeAgo } from "../time-ago";

interface Props {
  leaf: AdminLeaf;
  busy: boolean;
  onUpdate: (patch: LeafPatch) => void;
  /** Asks first (the confirm sheet); the card never deletes by itself. */
  onDelete: () => void;
  /** "pane" = the big reading pane on desktop. */
  size?: "card" | "pane";
  className?: string;
}

type Action = "publish" | "reject" | "resolve";

/** One leaf to review: what it says, where it is from, and big buttons to decide. */
export function AdminLeafCard({ leaf, busy, onUpdate, onDelete, size = "card", className }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const [clicked, setClicked] = useState<Action | null>(null);
  const canResolve = leaf.status === "published" && leaf.kind === "need";
  const pane = size === "pane";

  function act(action: Action, patch: LeafPatch) {
    setClicked(action);
    onUpdate(patch);
  }

  // The spinner shows on the button that was pressed.
  const icon = (action: Action, Icon: typeof Check) =>
    busy && clicked === action ? <Loader2 className="animate-spin" aria-hidden /> : <Icon aria-hidden />;

  const BIG = "h-12 flex-1 rounded-full text-base";

  return (
    <article
      aria-busy={busy || undefined}
      className={cn("flex flex-col rounded-[24px] border bg-card p-5", pane && "p-7 lg:p-9", className)}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <KindIcon kind={leaf.kind} className={cn("size-8", pane && "size-10")} />
        <LeafKindLabel kind={leaf.kind} className={cn(pane && "text-base")} />
        <span className="text-muted-foreground" aria-hidden>
          ·
        </span>
        <span className="text-sm font-medium">{localized(leaf.city.name, locale)}</span>
        {leaf.resolved && (
          <Badge variant="secondary" className="gap-1">
            <Flower2 className="size-3" aria-hidden />
            {t("City.resolved")}
          </Badge>
        )}
        {leaf.isExample && <Badge variant="outline">{t("Common.example")}</Badge>}
        <time dateTime={leaf.createdAt} className="ms-auto text-xs text-muted-foreground">
          {timeAgo(leaf.createdAt, locale)}
        </time>
      </header>

      <p dir="auto" className={cn("mt-4 font-heading text-xl leading-loose", pane && "text-2xl leading-loose lg:text-[28px]")}>
        {leaf.body}
      </p>

      <p className="mt-3 text-sm text-muted-foreground">
        — {leaf.displayName ?? t("Common.anonymous")}
        {leaf.meTooCount > 0 && ` · ${t("Admin.meTooCount", { count: leaf.meTooCount })}`}
      </p>

      <div className={cn("mt-5 flex flex-wrap gap-2 border-t pt-4", pane && "mt-auto pt-6")}>
        {leaf.status !== "published" && (
          <Button disabled={busy} className={BIG} onClick={() => act("publish", { status: "published" })}>
            {icon("publish", Check)}
            {t("Admin.publish")}
          </Button>
        )}
        {canResolve && (
          <Button
            variant="secondary"
            disabled={busy}
            className={BIG}
            onClick={() => act("resolve", { resolved: !leaf.resolved })}
          >
            {icon("resolve", leaf.resolved ? Sprout : Flower2)}
            {t(leaf.resolved ? "Admin.unresolve" : "Admin.resolve")}
          </Button>
        )}
        {leaf.status !== "rejected" && (
          <Button
            variant="outline"
            disabled={busy}
            className={BIG}
            onClick={() => act("reject", { status: "rejected" })}
          >
            {icon("reject", X)}
            {t("Admin.reject")}
          </Button>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        disabled={busy}
        onClick={onDelete}
        className="mt-3 self-end text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 aria-hidden />
        {t("Admin.delete")}
      </Button>
    </article>
  );
}
