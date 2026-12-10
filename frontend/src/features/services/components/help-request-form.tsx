"use client";

import { LifeBuoy, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CityOption } from "@/features/cities/city-option";
import { CONTACT_MAX, HELP_BODY_MAX, HELP_BODY_MIN, type ServiceKind } from "@/lib/api/types";
import { askForHelp } from "../api";
import { isContact } from "../contact";
import { SENSITIVE_SERVICES } from "../data";
import {
  Checkbox,
  CitySelect,
  FieldError,
  FormSuccess,
  Honeypot,
  INPUT,
  ServerErrorAlert,
  ServiceTiles,
  toServerError,
  type ServerError,
} from "./form-parts";

type Field = "service" | "city" | "body" | "contact" | "consent";
const FIELDS: Field[] = ["service", "city", "body", "contact", "consent"];

/**
 * «أحتاج مساعدة»: someone asks for one service in their city. The request waits as "new"
 * until the admin connects it to a checked volunteer.
 */
export function HelpRequestForm({ cities, onClose }: { cities: CityOption[]; onClose: () => void }) {
  const t = useTranslations("ServiceForms");
  const ids = {
    service: useId(),
    city: useId(),
    cityError: useId(),
    body: useId(),
    bodyError: useId(),
    bodyHint: useId(),
    contact: useId(),
    contactError: useId(),
    consent: useId(),
    consentError: useId(),
  };
  const serviceRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLSelectElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const [service, setService] = useState<ServiceKind | null>(null);
  const [citySlug, setCitySlug] = useState("");
  const [body, setBody] = useState("");
  const [contact, setContact] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const fix = (field: Field) => setErrors((e) => (e[field] ? { ...e, [field]: false } : e));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<Field, boolean> = {
      service: !service,
      city: !citySlug,
      body: body.trim().length < HELP_BODY_MIN,
      contact: !isContact(contact),
      consent: !consent,
    };
    setErrors(next);
    setServerError(null);
    const first = FIELDS.find((f) => next[f]);
    const targets = { service: serviceRef, city: cityRef, body: bodyRef, contact: contactRef, consent: consentRef };
    if (first) return targets[first].current?.focus();
    if (!service) return; // Covered by the check above; this tells TypeScript.

    setSubmitting(true);
    try {
      await askForHelp({
        service,
        citySlug,
        body: body.trim(),
        contact: contact.trim(),
        consent: true,
        website: honeypot || undefined,
      });
      setSent(true);
    } catch (error) {
      setServerError(toServerError(error));
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) return <FormSuccess title={t("successAskTitle")} body={t("successAskBody")} onClose={onClose} />;

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
          <LifeBuoy className="size-6" aria-hidden />
        </span>
        <div className="space-y-0.5">
          <h2 className="font-heading text-xl leading-snug font-medium">{t("askTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("askDescription")}</p>
        </div>
      </div>

      <ServiceTiles
        legend={t("serviceLabel")}
        selected={service ? [service] : []}
        onToggle={(s) => {
          setService(s);
          fix("service");
        }}
        invalid={errors.service}
        errorId={ids.service}
        error={t("errors.noService")}
        firstRef={serviceRef}
      />

      {/* Medical, mental-health and legal help: a reminder that this is not an emergency service. */}
      {service && SENSITIVE_SERVICES.includes(service) && (
        <p className="flex gap-2 rounded-xl bg-need/10 px-4 py-3 text-sm leading-relaxed text-need">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t("safetyNote")}
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor={ids.city}>{t("cityLabel")}</Label>
        <CitySelect
          id={ids.city}
          cities={cities}
          value={citySlug}
          onChange={(slug) => {
            setCitySlug(slug);
            fix("city");
          }}
          placeholder={t("cityPlaceholder")}
          invalid={errors.city}
          describedBy={ids.cityError}
          selectRef={cityRef}
        />
        <FieldError id={ids.cityError}>{errors.city && t("errors.noCity")}</FieldError>
      </div>

      <div className="space-y-2">
        <Label htmlFor={ids.body}>{t("bodyLabel")}</Label>
        <Textarea
          ref={bodyRef}
          id={ids.body}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (e.target.value.trim().length >= HELP_BODY_MIN) fix("body");
          }}
          maxLength={HELP_BODY_MAX}
          rows={4}
          placeholder={t("bodyPlaceholder")}
          aria-invalid={errors.body}
          aria-describedby={`${ids.bodyError} ${ids.bodyHint}`}
          className="min-h-28 rounded-xl bg-card/90 px-3.5 py-3 text-base leading-relaxed"
        />
        <div className="flex items-start justify-between gap-3">
          <FieldError id={ids.bodyError}>{errors.body && t("errors.bodyTooShort")}</FieldError>
          <p className="ms-auto shrink-0 text-xs text-muted-foreground tabular-nums">
            {t("counter", { used: body.length, max: HELP_BODY_MAX })}
          </p>
        </div>
        <p id={ids.bodyHint} className="text-xs text-muted-foreground">
          {t("bodyHint")}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={ids.contact}>{t("contactLabel")}</Label>
        <Input
          ref={contactRef}
          id={ids.contact}
          value={contact}
          onChange={(e) => {
            setContact(e.target.value);
            fix("contact");
          }}
          maxLength={CONTACT_MAX}
          dir="ltr"
          placeholder={t("contactPlaceholder")}
          aria-invalid={errors.contact}
          aria-describedby={ids.contactError}
          className={INPUT}
        />
        <FieldError id={ids.contactError}>{errors.contact && t("errors.badContact")}</FieldError>
        <p className="text-xs text-muted-foreground">{t("contactHintRequest")}</p>
      </div>

      <div className="space-y-2">
        <Checkbox
          id={ids.consent}
          checked={consent}
          onChange={(checked) => {
            setConsent(checked);
            fix("consent");
          }}
          invalid={errors.consent}
          describedBy={ids.consentError}
          inputRef={consentRef}
        >
          {t("consentRequest")}
        </Checkbox>
        <FieldError id={ids.consentError}>{errors.consent && t("errors.noConsent")}</FieldError>
      </div>

      <Honeypot value={honeypot} onChange={setHoneypot} />
      {serverError && <ServerErrorAlert>{t(`errors.${serverError}`)}</ServerErrorAlert>}

      <Button type="submit" size="lg" disabled={submitting} className="h-12 w-full rounded-full text-base">
        <LifeBuoy aria-hidden />
        {submitting ? t("submitting") : t("submitAsk")}
      </Button>
    </form>
  );
}
