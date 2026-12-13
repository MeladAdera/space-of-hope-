import { Flower2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { Leaf, MeTooResult } from "@/lib/api/types";
import { LeafKindLabel } from "./leaf-kind-label";
import { MeTooButton } from "./me-too-button";

export function LeafCard({ leaf, onMeToo }: { leaf: Leaf; onMeToo: (result: MeTooResult) => void }) {
  const t = useTranslations();

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs">
      <header className="flex flex-wrap items-center gap-2">
        <LeafKindLabel kind={leaf.kind} />
        {leaf.resolved && (
          <Badge variant="secondary" className="gap-1">
            <Flower2 className="size-3" aria-hidden />
            {t("City.resolved")}
          </Badge>
        )}
        {leaf.isExample && (
          <Badge variant="outline" className="ms-auto">
            {t("Common.example")}
          </Badge>
        )}
      </header>

      <p dir="auto" className="flex-1 font-serif text-lg leading-loose text-card-foreground">{leaf.body}</p>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-sm text-muted-foreground">
          {leaf.displayName ?? t("Common.anonymous")}
        </span>
        <MeTooButton leafId={leaf.id} on={leaf.meToo} count={leaf.meTooCount} onChange={onMeToo} />
      </footer>
    </article>
  );
}
