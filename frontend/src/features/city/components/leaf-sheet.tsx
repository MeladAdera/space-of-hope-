"use client";

import { Flower2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Sheet } from "@/components/ui/sheet";
import type { CityOption } from "@/features/cities/city-option";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { LeafKindLabel } from "@/features/leaves/components/leaf-kind-label";
import { MeTooButton } from "@/features/leaves/components/me-too-button";
import { ShareLeaf } from "@/features/leaves/components/share-leaf";
import type { Leaf, MeTooResult } from "@/lib/api/types";
import { drawnKind } from "@/features/leaves/leaf-look";

interface Props {
  open: boolean;
  /** Stays set while the sheet slides away, so it does not go blank. */
  leaf: Leaf | null;
  city: CityOption;
  onClose: () => void;
  onMeToo: (result: MeTooResult) => void;
}

/** One leaf, opened from the tree or from its link, with "me too" and the share buttons. */
export function LeafSheet({ open, leaf, city, onClose, onMeToo }: Props) {
  const t = useTranslations();

  return (
    <Sheet
      open={open}
      onOpenChange={(open) => !open && onClose()}
      title={t("City.leafSheetTitle", { city: city.name })}
      titleHidden
    >
      {leaf && (
        <article className="space-y-5">
          <header className="flex flex-wrap items-center gap-3">
            <KindIcon kind={drawnKind(leaf)} className="size-12" />
            <LeafKindLabel kind={leaf.kind} className="text-base" />
            {leaf.resolved && (
              <Badge variant="secondary" className="gap-1">
                <Flower2 className="size-3" aria-hidden />
                {t("City.resolved")}
              </Badge>
            )}
            {leaf.isExample && <Badge variant="outline">{t("Common.example")}</Badge>}
          </header>

          <p dir="auto" className="font-serif text-xl leading-loose text-card-foreground md:text-2xl md:leading-loose">{leaf.body}</p>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <span className="text-sm text-muted-foreground">
              {leaf.displayName ?? t("Common.anonymous")} · {city.name}
            </span>
            <MeTooButton leafId={leaf.id} on={leaf.meToo} count={leaf.meTooCount} onChange={onMeToo} />
          </footer>
          <p className="text-xs text-muted-foreground">{t("City.meTooHint")}</p>
          <ShareLeaf leaf={leaf} city={city} className="justify-start border-t pt-4" />
        </article>
      )}
    </Sheet>
  );
}
