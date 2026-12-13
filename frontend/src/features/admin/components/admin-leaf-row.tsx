"use client";

import { useLocale, useTranslations } from "next-intl";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { KIND_TEXT_COLOR } from "@/features/leaves/components/leaf-kind-label";
import type { AdminLeaf } from "@/lib/api/types";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";
import { timeAgo } from "../time-ago";

interface Props {
  leaf: AdminLeaf;
  selected: boolean;
  onSelect: () => void;
}

/** Desktop: one compact line in the list. Pressing it opens the leaf in the reading pane. */
export function AdminLeafRow({ leaf, selected, onSelect }: Props) {
  const t = useTranslations("LeafKind");
  const locale = useLocale();

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected || undefined}
      data-leaf-id={leaf.id}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border border-transparent p-3 text-start transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none",
        selected && "border-border bg-card shadow-sm",
      )}
    >
      <KindIcon kind={leaf.kind} className="mt-0.5 size-7 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm">
          <span className={cn("font-semibold", KIND_TEXT_COLOR[leaf.kind])}>{t(leaf.kind)}</span>
          <span className="text-muted-foreground">· {localized(leaf.city.name, locale)}</span>
          <time dateTime={leaf.createdAt} className="ms-auto shrink-0 text-xs text-muted-foreground">
            {timeAgo(leaf.createdAt, locale)}
          </time>
        </span>
        <span dir="auto" className="mt-1 line-clamp-2 block text-sm leading-relaxed text-card-foreground">{leaf.body}</span>
      </span>
    </button>
  );
}
