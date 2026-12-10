"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** The admin's own note on a volunteer or a request. "Save" shows only when it changed. */
export function AdminNote({ value, busy, onSave }: { value: string | null; busy: boolean; onSave: (note: string) => void }) {
  const t = useTranslations("Admin");
  const id = useId();
  const [draft, setDraft] = useState(value ?? "");
  const changed = draft.trim() !== (value ?? "");

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {t("note")}
      </label>
      <Textarea
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        maxLength={500}
        rows={2}
        placeholder={t("notePlaceholder")}
        className="min-h-16 rounded-xl bg-background text-sm"
      />
      {changed && (
        <Button size="sm" variant="secondary" disabled={busy} className="rounded-full" onClick={() => onSave(draft.trim())}>
          {t("noteSave")}
        </Button>
      )}
    </div>
  );
}
