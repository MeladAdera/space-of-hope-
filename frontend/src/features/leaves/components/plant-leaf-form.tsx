"use client";

import { ChevronDown, MapPin, Sprout } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CityOption } from "@/features/cities/city-option";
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
import { LEAF_SHAPE, LEAF_SURFACE } from "../leaf-look";
import { KindIcon } from "./kind-icon";
import { LeafVeins } from "./leaf-veins";
import { ShareLeaf, type SharedLeaf } from "./share-leaf";
import { KIND_TEXT_COLOR } from "./leaf-kind-label";

type ServerError = "dailyLimit" | "tooFast" | "generic";

function toServerError(error: unknown): ServerError {
  if (error instanceof ApiError && error.status === 429) {
    return error.message.startsWith("Daily") ? "dailyLimit" : "tooFast";
  }
  return "generic";
}

interface Props {
  /** Every city, for the «مدينتك» field. */
  cities: CityOption[];
  /** The chosen city's slug, or null when none is chosen yet. The owner keeps it (the home map changes it too). */
  citySlug: string | null;
  onCityChange: (city: CityOption) => void;
  /** A short line under the city field (the home page says the map works too). */
  cityHint?: string;
  /** After planting, offer a link to the city's tree (useful on the home page, not on the tree itself). */
  linkToCity?: boolean;
  /** Called once the leaf is saved, with its city. */
  onPlanted?: (city: CityOption) => void;
  /** "leaf": a card shaped and tinted like the leaf being planted. "plain": no card (inside a sheet). */
  variant?: "leaf" | "plain";
}

/**
 * The form to plant a leaf: city, kind, text, and an optional name.
 * The send button is always on. Sending checks the fields first and points at the one that is missing.
 */
export function PlantLeafForm({
  cities,
  citySlug,
  onCityChange,
  cityHint,
  linkToCity,
  onPlanted,
  variant = "leaf",
}: Props) {
  const leaf = variant === "leaf";
  // The leaf card sits beside the map on desktop. There it gets tighter, so the whole chapter fits one screen.
  const desk = (classes: string) => (leaf ? classes : "");
  const t = useTranslations("PlantForm");
  const tKind = useTranslations("LeafKind");
  const tShare = useTranslations("ShareLeaf");
  const ids = {
    city: useId(),
    cityError: useId(),
    body: useId(),
    bodyError: useId(),
    name: useId(),
    kind: useId(),
  };
  const cityRef = useRef<HTMLSelectElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const [kind, setKind] = useState<LeafKind>("wish");
  const [body, setBody] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ city: false, body: false });
  const [serverError, setServerError] = useState<ServerError | null>(null);
  // The new leaf and its city, for the "planted" card and its share buttons.
  const [planted, setPlanted] = useState<{ city: CityOption; leaf: SharedLeaf } | null>(null);

  const city = cities.find((c) => c.slug === citySlug) ?? null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = { city: !city, body: body.trim().length < LEAF_BODY_MIN };
    setFieldErrors(errors);
    setServerError(null);
    if (errors.city) return cityRef.current?.focus();
    if (errors.body || !city) return bodyRef.current?.focus();

    setSubmitting(true);
    try {
      const leafBody = body.trim();
      const name = displayName.trim() || undefined;
      const { id } = await plantLeaf({
        citySlug: city.slug,
        kind,
        body: leafBody,
        displayName: name,
        website: honeypot || undefined,
      });
      setPlanted({ city, leaf: { id, kind, body: leafBody, displayName: name ?? null, resolved: false } });
      setBody("");
      onPlanted?.(city);
    } catch (e) {
      setServerError(toServerError(e));
    } finally {
      setSubmitting(false);
    }
  }

  if (planted) {
    return (
      <div
        role="status"
        className={cn(
          "relative flex flex-col items-center gap-3 overflow-hidden px-5 py-8 text-center text-foreground",
          leaf && cn(LEAF_SHAPE, LEAF_SURFACE.wish),
        )}
      >
        {leaf && <LeafVeins />}
        <span className="relative grid size-14 place-items-center rounded-full bg-card text-primary shadow-sm">
          <Sprout className="size-7" aria-hidden />
        </span>
        <p className="relative font-heading text-2xl font-medium text-foreground">
          {t("successTitle")}
        </p>
        <p className="relative max-w-xs text-[15px] text-muted-foreground">
          {t("successBody")}
        </p>
        <div className="relative mt-3 w-full border-t pt-4">
          <p className="font-medium text-foreground">{tShare("title")}</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">{tShare("hint")}</p>
          <ShareLeaf leaf={planted.leaf} city={planted.city} className="mt-3" />
        </div>
        <div className="relative mt-1 flex flex-wrap justify-center gap-2">
          <Button
            variant="ghost"
            className="h-11 rounded-full px-5"
            onClick={() => setPlanted(null)}
          >
            {t("plantAnother")}
          </Button>
          {linkToCity && (
            <Link
              href={`/${planted.city.slug}`}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "h-11 rounded-full px-5",
              )}
            >
              {t("seeTree", { city: planted.city.name })}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-kind={kind}
      className={cn(
        "relative isolate overflow-hidden transition-colors duration-500",
        leaf && cn(LEAF_SHAPE, LEAF_SURFACE[kind], "p-5 sm:p-7"),
      )}
    >
      {leaf && <LeafVeins />}
      {/* The surface colour sets the veins' colour; the content goes back to the normal text colour. */}
      <div
        className={cn(
          "relative space-y-6 text-foreground",
          desk("lg:space-y-4"),
        )}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-card shadow-sm">
            <KindIcon kind={kind} className="size-7" />
          </span>
          <div className="space-y-0.5">
            <h2 className="font-heading text-xl leading-snug font-medium">
              {city ? t("title", { city: city.name }) : t("titleNoCity")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("description")}</p>
          </div>
        </div>

        {/* City */}
        <div className="space-y-2">
          <Label htmlFor={ids.city}>{t("cityLabel")}</Label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-leaf"
              aria-hidden
            />
            <select
              ref={cityRef}
              id={ids.city}
              value={citySlug ?? ""}
              onChange={(e) => {
                const next = cities.find((c) => c.slug === e.target.value);
                if (next) onCityChange(next);
                setFieldErrors((f) => ({ ...f, city: false }));
              }}
              aria-invalid={fieldErrors.city}
              aria-describedby={fieldErrors.city ? ids.cityError : undefined}
              className={cn(
                "h-12 w-full cursor-pointer appearance-none rounded-xl border border-input bg-card/90 ps-11 pe-10 text-base transition-colors outline-none",
                "hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
                !city && "text-muted-foreground",
              )}
            >
              <option value="" disabled>
                {t("cityPlaceholder")}
              </option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug} className="text-foreground">
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
          </div>
          {fieldErrors.city ? (
            <p id={ids.cityError} className="text-sm text-destructive">
              {t("errors.noCity")}
            </p>
          ) : (
            cityHint && (
              <p
                className={cn(
                  "text-xs text-muted-foreground",
                  desk("lg:hidden"),
                )}
              >
                {cityHint}
              </p>
            )
          )}
        </div>

        {/* Kind: three tiles. Native radios, so arrow keys move between them. */}
        <fieldset className="space-y-2" aria-describedby={ids.kind}>
          <legend className="mb-2 text-sm font-medium">{t("kindLabel")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {LEAF_KINDS.map((k) => (
              <label
                key={k}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-input bg-card/80 px-2 py-3 text-center transition-colors",
                  desk("lg:flex-row lg:justify-center lg:gap-2 lg:py-2.5"),
                  "hover:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                  "has-[:checked]:border-ring has-[:checked]:bg-card has-[:checked]:shadow-sm has-[:checked]:ring-2 has-[:checked]:ring-ring/40",
                )}
              >
                <input
                  type="radio"
                  name="kind"
                  value={k}
                  checked={kind === k}
                  onChange={() => setKind(k)}
                  className="sr-only"
                />
                <KindIcon
                  kind={k}
                  className={cn("size-8", desk("lg:size-6"))}
                />
                <span
                  className={cn("text-sm font-semibold", KIND_TEXT_COLOR[k])}
                >
                  {tKind(k)}
                </span>
              </label>
            ))}
          </div>
          <p
            id={ids.kind}
            className="text-center text-xs text-muted-foreground"
          >
            {t(`kindHint.${kind}`)}
          </p>
        </fieldset>

        {/* Text */}
        <div className="space-y-2">
          <Label htmlFor={ids.body}>{t(`bodyLabel.${kind}`)}</Label>
          <Textarea
            ref={bodyRef}
            id={ids.body}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              if (
                fieldErrors.body &&
                e.target.value.trim().length >= LEAF_BODY_MIN
              ) {
                setFieldErrors((f) => ({ ...f, body: false }));
              }
            }}
            placeholder={t(`bodyPlaceholder.${kind}`)}
            maxLength={LEAF_BODY_MAX}
            rows={leaf ? 3 : 4}
            required
            aria-invalid={fieldErrors.body}
            aria-describedby={fieldErrors.body ? ids.bodyError : undefined}
            className={cn(
              "min-h-28 rounded-xl bg-card/90 px-3.5 py-3 font-serif text-base leading-relaxed",
              desk("lg:min-h-24"),
            )}
          />
          <div className="flex items-start justify-between gap-3 text-xs">
            <p id={ids.bodyError} className="text-sm text-destructive">
              {fieldErrors.body && t("errors.bodyTooShort")}
            </p>
            <p className="shrink-0 text-muted-foreground tabular-nums">
              {t("bodyCounter", { used: body.length, max: LEAF_BODY_MAX })}
            </p>
          </div>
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

        {serverError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {t(`errors.${serverError}`)}
          </p>
        )}

        {/* Name, then send. On desktop they share one row. */}
        <div
          className={cn(
            "space-y-6",
            desk("lg:grid lg:grid-cols-2 lg:items-end lg:gap-3 lg:space-y-0"),
          )}
        >
          <div className="space-y-2">
            <Label htmlFor={ids.name}>
              {t("nameLabel")}
              <span className="font-normal text-muted-foreground">
                {t("optional")}
              </span>
            </Label>
            <Input
              id={ids.name}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={DISPLAY_NAME_MAX}
              autoComplete="nickname"
              placeholder={t("namePlaceholder")}
              className="h-12 rounded-xl bg-card/90 px-3.5 md:text-base"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="h-12 w-full rounded-full text-base"
          >
            <Sprout aria-hidden />
            {submitting ? t("submitting") : t("submit")}
          </Button>
        </div>
      </div>
    </form>
  );
}
