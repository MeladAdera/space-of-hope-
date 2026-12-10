"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";

interface Props {
  open: boolean;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
  /** Texts for something other than a leaf (a volunteer, a request). */
  title?: string;
  body?: string;
}

/** "Delete for good?": a sheet in the site's style, instead of the browser's confirm box. */
export function DeleteConfirm({ open, busy, onConfirm, onClose, title, body }: Props) {
  const t = useTranslations("Admin");

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()} title={title ?? t("deleteTitle")}>
      <p className="leading-relaxed text-muted-foreground">{body ?? t("deleteBody")}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
        <Button variant="outline" className="h-12 flex-1 rounded-full text-base" onClick={onClose}>
          {t("deleteNo")}
        </Button>
        <Button
          disabled={busy}
          onClick={onConfirm}
          className="h-12 flex-1 rounded-full bg-destructive text-base text-white hover:bg-destructive/90"
        >
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
          {t("deleteYes")}
        </Button>
      </div>
    </Sheet>
  );
}
