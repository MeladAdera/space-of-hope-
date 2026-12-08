import { useTranslations } from "next-intl";
import type { LeafKind } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const KIND_TEXT_COLOR: Record<LeafKind, string> = {
  wish: "text-wish",
  need: "text-need",
  better: "text-better",
};

export function LeafKindLabel({ kind, className }: { kind: LeafKind; className?: string }) {
  const t = useTranslations("LeafKind");
  return (
    <span className={cn("text-sm font-semibold", KIND_TEXT_COLOR[kind], className)}>
      {t(kind)}
    </span>
  );
}
