"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { MeTooResult } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { setMeToo } from "../api";

interface Props {
  leafId: string;
  on: boolean;
  count: number;
  /** The owner keeps the state, so every view of this leaf (card, tree sheet) shows the same count. */
  onChange: (result: MeTooResult) => void;
}

/** Updates at once, then rolls back if the server says no. */
export function MeTooButton({ leafId, on, count, onChange }: Props) {
  const t = useTranslations("MeToo");
  const [busy, setBusy] = useState(false);

  async function toggle() {
    const previous = { meToo: on, meTooCount: count };
    const next = !on;
    onChange({ meToo: next, meTooCount: Math.max(0, count + (next ? 1 : -1)) });
    setBusy(true);
    try {
      onChange(await setMeToo(leafId, next));
    } catch {
      onChange(previous);
      toast.error(t("error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant={on ? "secondary" : "outline"}
      size="sm"
      aria-pressed={on}
      disabled={busy}
      onClick={toggle}
      className="min-h-9 rounded-full px-3"
    >
      <Heart className={cn("size-4", on && "fill-current text-better")} aria-hidden />
      {t("label")}
      {count > 0 && <span className="ms-1 border-s ps-2 text-muted-foreground tabular-nums">{count}</span>}
    </Button>
  );
}
