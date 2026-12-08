"use client";

import { Check, Flower2, Sprout, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import type { AdminLeaf } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import type { LeafPatch } from "../api";

interface Props {
  leaf: AdminLeaf;
  busy: boolean;
  onUpdate: (patch: LeafPatch) => void;
  onDelete: () => void;
}

export function AdminLeafCard({ leaf, busy, onUpdate, onDelete }: Props) {
  const t = useTranslations();
  const locale = useLocale();
  const canResolve = leaf.status === "published" && leaf.kind === "need";

  return (
    <article className="space-y-3 rounded-xl border bg-card p-4">
      <header className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">{localized(leaf.city.name, locale)}</span>
        <span aria-hidden>·</span>
        <LeafKindLabel kind={leaf.kind} />
        {leaf.resolved && (
          <Badge variant="secondary" className="gap-1">
            <Flower2 className="size-3" aria-hidden />
            {t("City.resolved")}
          </Badge>
        )}
        {leaf.isExample && <Badge variant="outline">{t("Common.example")}</Badge>}
        <span className="ms-auto text-xs text-muted-foreground">
          {new Date(leaf.createdAt).toLocaleDateString(locale)}
        </span>
      </header>

      <p className="font-serif text-lg leading-loose">{leaf.body}</p>

      <p className="text-sm text-muted-foreground">
        {leaf.displayName ?? t("Common.anonymous")}
        {leaf.meTooCount > 0 && ` · ${t("Admin.meTooCount", { count: leaf.meTooCount })}`}
      </p>

      <footer className="flex flex-wrap gap-2 border-t pt-3">
        {leaf.status !== "published" && (
          <Button size="sm" disabled={busy} onClick={() => onUpdate({ status: "published" })}>
            <Check aria-hidden />
            {t("Admin.publish")}
          </Button>
        )}
        {canResolve && (
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => onUpdate({ resolved: !leaf.resolved })}
          >
            {leaf.resolved ? <Sprout aria-hidden /> : <Flower2 aria-hidden />}
            {t(leaf.resolved ? "Admin.unresolve" : "Admin.resolve")}
          </Button>
        )}
        {leaf.status !== "rejected" && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => onUpdate({ status: "rejected" })}
          >
            <X aria-hidden />
            {t("Admin.reject")}
          </Button>
        )}
        <Button
          size="sm"
          variant="destructive"
          disabled={busy}
          className="ms-auto"
          onClick={() => window.confirm(t("Admin.deleteConfirm")) && onDelete()}
        >
          <Trash2 aria-hidden />
          {t("Admin.delete")}
        </Button>
      </footer>
    </article>
  );
}
