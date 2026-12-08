"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { setMeToo } from "../api";

interface Props {
  leafId: string;
  initialOn: boolean;
  initialCount: number;
}

/** Updates at once, then rolls back if the server says no. */
export function MeTooButton({ leafId, initialOn, initialCount }: Props) {
  const t = useTranslations("MeToo");
  const [on, setOn] = useState(initialOn);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    const previous = { on, count };
    const next = !on;
    setOn(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    setBusy(true);
    try {
      const result = await setMeToo(leafId, next);
      setOn(result.meToo);
      setCount(result.meTooCount);
    } catch {
      setOn(previous.on);
      setCount(previous.count);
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
      {count > 0 && (
        <span className="ms-1 border-s ps-2 text-muted-foreground tabular-nums">{count}</span>
      )}
    </Button>
  );
}
