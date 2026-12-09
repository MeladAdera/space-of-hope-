"use client";

import { Sprout } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/http";
import {
  DISPLAY_NAME_MAX,
  LEAF_BODY_MAX,
  LEAF_BODY_MIN,
  LEAF_KINDS,
  type LeafKind,
} from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { plantLeaf } from "../api";
import { KIND_TEXT_COLOR } from "./leaf-kind-label";

type ErrorKey = "bodyTooShort" | "dailyLimit" | "tooFast" | "generic";

function toErrorKey(error: unknown): ErrorKey {
  if (error instanceof ApiError && error.status === 429) {
    return error.message.startsWith("Daily") ? "dailyLimit" : "tooFast";
  }
  return "generic";
}

interface Props {
  /** null: no city yet (the home page shows the form before a city is picked). Sending waits for one. */
  citySlug: string | null;
  cityName: string | null;
  /** Called once the leaf is saved. */
  onPlanted?: () => void;
  /** Extra classes for the outer box (inside a sheet the box needs no border of its own). */
  className?: string;
}

export function PlantLeafForm({ citySlug, cityName, onPlanted, className }: Props) {
  const t = useTranslations("PlantForm");
  const tKind = useTranslations("LeafKind");
  const ids = { body: useId(), name: useId(), error: useId() };

  const [kind, setKind] = useState<LeafKind>("wish");
  const [body, setBody] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!citySlug) return;
    if (body.trim().length < LEAF_BODY_MIN) {
      setError("bodyTooShort");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await plantLeaf({
        citySlug,
        kind,
        body: body.trim(),
        displayName: displayName.trim() || undefined,
        website: honeypot || undefined,
      });
      setDone(true);
      setBody("");
      onPlanted?.();
    } catch (e) {
      setError(toErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className={cn("space-y-3 rounded-xl border bg-secondary p-5 text-center", className)} role="status">
        <p className="font-heading text-xl font-medium">{t("successTitle")}</p>
        <p className="text-sm">{t("successBody")}</p>
        <Button variant="outline" onClick={() => setDone(false)}>
          {t("plantAnother")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("space-y-5 rounded-xl border bg-card p-5", className)}>
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-medium">
          {cityName ? t("title", { city: cityName }) : t("titleNoCity")}
        </h2>
        <p className="text-sm text-muted-foreground">{cityName ? t("description") : t("pickCityFirst")}</p>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">{t("kindLabel")}</legend>
        <RadioGroup value={kind} onValueChange={(value) => setKind(value as LeafKind)}>
          {LEAF_KINDS.map((k) => (
            <Label
              key={k}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal transition-colors",
                kind === k ? "border-ring bg-secondary" : "hover:bg-muted",
              )}
            >
              <RadioGroupItem value={k} />
              <span className={cn("font-semibold", KIND_TEXT_COLOR[k])}>{tKind(k)}</span>
              <span className="text-sm text-muted-foreground">{t(`kindHint.${k}`)}</span>
            </Label>
          ))}
        </RadioGroup>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor={ids.body}>{t(`bodyLabel.${kind}`)}</Label>
        <Textarea
          id={ids.body}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t(`bodyPlaceholder.${kind}`)}
          maxLength={LEAF_BODY_MAX}
          rows={4}
          required
          aria-invalid={error === "bodyTooShort"}
          aria-describedby={error ? ids.error : undefined}
          className="font-serif text-base leading-relaxed"
        />
        <p className="text-end text-xs text-muted-foreground">
          {t("bodyCounter", { used: body.length, max: LEAF_BODY_MAX })}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={ids.name}>{t("nameLabel")}</Label>
        <Input
          id={ids.name}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          maxLength={DISPLAY_NAME_MAX}
          autoComplete="nickname"
        />
        <p className="text-xs text-muted-foreground">{t("nameHint")}</p>
      </div>

      {/* Honeypot: hidden from people and screen readers. Bots fill it, then we ignore the post. */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -start-[9999px] size-px opacity-0"
      />

      {error && (
        <p id={ids.error} role="alert" className="text-sm text-destructive">
          {t(`errors.${error}`)}
        </p>
      )}

      <Button type="submit" size="lg" disabled={submitting || !citySlug} className="h-11 w-full rounded-full">
        <Sprout aria-hidden />
        {!citySlug ? t("pickCityFirst") : submitting ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
