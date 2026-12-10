"use client";

import { CheckCircle2, ChevronDown, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode, Ref } from "react";
import { Button } from "@/components/ui/button";
import type { CityOption } from "@/features/cities/city-option";
import { ApiError } from "@/lib/api/http";
import type { ServiceKind } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { SERVICES } from "../data";

// Small pieces both service forms use. The look follows the plant form (features/leaves/components/plant-leaf-form.tsx).

export const INPUT = "h-12 rounded-xl bg-card/90 px-3.5 md:text-base";

export type ServerError = "dailyLimit" | "tooFast" | "generic";

export function toServerError(error: unknown): ServerError {
  if (error instanceof ApiError && error.status === 429) {
    return error.message.startsWith("Daily") ? "dailyLimit" : "tooFast";
  }
  return "generic";
}

/** A field's error line. Kept in the page (empty) so aria-describedby always points somewhere. */
export function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <p id={id} className="text-sm text-destructive empty:hidden">
      {children}
    </p>
  );
}

/** Hidden from people and screen readers. Bots fill it; the API then saves nothing. */
export function Honeypot({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <input
      type="text"
      name="website"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      tabIndex={-1}
      autoComplete="off"
      aria-hidden
      className="absolute -start-[9999px] size-px opacity-0"
    />
  );
}

interface CitySelectProps {
  id: string;
  cities: CityOption[];
  value: string;
  onChange: (slug: string) => void;
  placeholder: string;
  /** Lets the visitor go back to "no city" (the volunteer form: they may help online only). */
  allowNone?: boolean;
  invalid?: boolean;
  describedBy?: string;
  selectRef?: Ref<HTMLSelectElement>;
}

export function CitySelect({ id, cities, value, onChange, placeholder, allowNone, invalid, describedBy, selectRef }: CitySelectProps) {
  return (
    <div className="relative">
      <MapPin className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-leaf" aria-hidden />
      <select
        ref={selectRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(
          "h-12 w-full cursor-pointer appearance-none rounded-xl border border-input bg-card/90 ps-11 pe-10 text-base transition-colors outline-none",
          "hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
          !value && "text-muted-foreground",
        )}
      >
        <option value="" disabled={!allowNone}>
          {placeholder}
        </option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug} className="text-foreground">
            {c.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
    </div>
  );
}

interface ServiceTilesProps {
  legend: string;
  hint?: string;
  /** One service (radios) or many (checkboxes). Native inputs, so the keyboard works as usual. */
  multiple?: boolean;
  selected: ServiceKind[];
  onToggle: (service: ServiceKind) => void;
  invalid?: boolean;
  errorId: string;
  error?: string;
  firstRef?: Ref<HTMLInputElement>;
}

/** The 8 services as tiles with their icons. */
export function ServiceTiles({ legend, hint, multiple, selected, onToggle, invalid, errorId, error, firstRef }: ServiceTilesProps) {
  const t = useTranslations("Services.items");
  return (
    <fieldset className="space-y-2" aria-describedby={errorId} aria-invalid={invalid}>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      {hint && <p className="mb-2 text-xs text-muted-foreground">{hint}</p>}
      <div className="grid grid-cols-2 gap-2">
        {SERVICES.map(({ key, Icon }, i) => (
          <label
            key={key}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-input bg-card/80 px-3 py-2 text-sm transition-colors",
              "hover:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
              "has-[:checked]:border-primary has-[:checked]:bg-secondary has-[:checked]:font-medium",
              invalid && "border-destructive/60",
            )}
          >
            <input
              ref={i === 0 ? firstRef : undefined}
              type={multiple ? "checkbox" : "radio"}
              name={multiple ? undefined : "service"}
              value={key}
              checked={selected.includes(key)}
              onChange={() => onToggle(key)}
              className="sr-only"
            />
            <Icon className="size-5 shrink-0 text-better" strokeWidth={1.7} aria-hidden />
            {t(`${key}.name`)}
          </label>
        ))}
      </div>
      <FieldError id={errorId}>{invalid && error}</FieldError>
    </fieldset>
  );
}

interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  invalid?: boolean;
  describedBy?: string;
  inputRef?: Ref<HTMLInputElement>;
}

/** A plain checkbox with its label beside it (the label can wrap to many lines). */
export function Checkbox({ id, checked, onChange, children, invalid, describedBy, inputRef }: CheckboxProps) {
  return (
    <div className="flex items-start gap-3">
      <input
        ref={inputRef}
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className="mt-0.5 size-5 shrink-0 cursor-pointer accent-primary aria-invalid:outline-2 aria-invalid:outline-destructive"
      />
      <label htmlFor={id} className="cursor-pointer text-sm leading-relaxed">
        {children}
      </label>
    </div>
  );
}

export function ServerErrorAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
      {children}
    </p>
  );
}

/** Shown in place of the form once it is sent. */
export function FormSuccess({ title, body, onClose }: { title: string; body: string; onClose: () => void }) {
  const t = useTranslations("ServiceForms");
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-8 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
        <CheckCircle2 className="size-7" aria-hidden />
      </span>
      <p className="font-heading text-2xl font-medium">{title}</p>
      <p className="max-w-xs text-muted-foreground">{body}</p>
      <Button onClick={onClose} className="mt-2 h-11 rounded-full px-6">
        {t("close")}
      </Button>
    </div>
  );
}
