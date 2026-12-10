"use client";

import { HeartHandshake } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CityOption } from "@/features/cities/city-option";
import {
  AVAILABILITY_MAX,
  CONTACT_MAX,
  EXPERIENCE_MAX,
  EXPERIENCE_MIN,
  VOLUNTEER_NAME_MAX,
  VOLUNTEER_NAME_MIN,
  type ServiceKind,
} from "@/lib/api/types";
import { offerHelp } from "../api";
import { isContact } from "../contact";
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

type Field = "services" | "name" | "place" | "contact" | "experience" | "consent";
const FIELDS: Field[] = ["services", "name", "place", "contact", "experience", "consent"];

/**
 * «أريد أن أساعد»: a volunteer offers one or more services. They wait as "pending" until the admin checks them.
 * The send button is always on. Sending checks the fields first and moves focus to the first one that is wrong.
 */
export function VolunteerForm({ cities, onClose }: { cities: CityOption[]; onClose: () => void }) {
  const t = useTranslations("ServiceForms");
  const ids = {
    services: useId(),
    name: useId(),
    nameError: useId(),
    city: useId(),
    online: useId(),
    placeError: useId(),
    contact: useId(),
    contactError: useId(),
    experience: useId(),
    experienceError: useId(),
    availability: useId(),
    consent: useId(),
    consentError: useId(),
  };
  const servicesRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const placeRef = useRef<HTMLSelectElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const experienceRef = useRef<HTMLTextAreaElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const [services, setServices] = useState<ServiceKind[]>([]);
  const [name, setName] = useState("");
  const [citySlug, setCitySlug] = useState("");
  const [online, setOnline] = useState(false);
  const [contact, setContact] = useState("");
  const [experience, setExperience] = useState("");
  const [availability, setAvailability] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({});
  const [serverError, setServerError] = useState<ServerError | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  /** Clears a field's error as soon as the visitor touches it. */
  const fix = (field: Field) => setErrors((e) => (e[field] ? { ...e, [field]: false } : e));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<Field, boolean> = {
      services: services.length === 0,
      name: name.trim().length < VOLUNTEER_NAME_MIN,
      place: !citySlug && !online,
      contact: !isContact(contact),
      experience: experience.trim().length < EXPERIENCE_MIN,
      consent: !consent,
    };
    setErrors(next);
    setServerError(null);
    const first = FIELDS.find((f) => next[f]);
    const targets = { services: servicesRef, name: nameRef, place: placeRef, contact: contactRef, experience: experienceRef, consent: consentRef };
    if (first) return targets[first].current?.focus();

    setSubmitting(true);
    try {
      await offerHelp({
        services,
        name: name.trim(),
        citySlug: citySlug || undefined,
        online,
        contact: contact.trim(),
        experience: experience.trim(),
        availability: availability.trim() || undefined,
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

  if (sent) return <FormSuccess title={t("successOfferTitle")} body={t("successOfferBody")} onClose={onClose} />;

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-6">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
          <HeartHandshake className="size-6" aria-hidden />
        </span>
        <div className="space-y-0.5">
          <h2 className="font-heading text-xl leading-snug font-medium">{t("offerTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("offerDescription")}</p>
        </div>
      </div>

      <ServiceTiles
        legend={t("servicesLabel")}
        hint={t("servicesHint")}
        multiple
        selected={services}
        onToggle={(s) => {
          setServices((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));
          fix("services");
        }}
        invalid={errors.services}
        errorId={ids.services}
        error={t("errors.noServices")}
        firstRef={servicesRef}
      />

      <div className="space-y-2">
        <Label htmlFor={ids.name}>{t("nameLabel")}</Label>
        <Input
          ref={nameRef}
          id={ids.name}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            fix("name");
          }}
          maxLength={VOLUNTEER_NAME_MAX}
          autoComplete="name"
          placeholder={t("namePlaceholder")}
          aria-invalid={errors.name}
          aria-describedby={ids.nameError}
          className={INPUT}
        />
        <FieldError id={ids.nameError}>{errors.name && t("errors.nameTooShort")}</FieldError>
      </div>

      {/* Where: a city for in-person help, or online, or both. */}
      <div className="space-y-3">
        <Label htmlFor={ids.city}>{t("volunteerCityLabel")}</Label>
        <CitySelect
          id={ids.city}
          cities={cities}
          value={citySlug}
          onChange={(slug) => {
            setCitySlug(slug);
            fix("place");
          }}
          placeholder={t("volunteerCityPlaceholder")}
          allowNone
          invalid={errors.place}
          describedBy={ids.placeError}
          selectRef={placeRef}
        />
        <Checkbox
          id={ids.online}
          checked={online}
          onChange={(checked) => {
            setOnline(checked);
            fix("place");
          }}
        >
          {t("onlineLabel")}
        </Checkbox>
        <FieldError id={ids.placeError}>{errors.place && t("errors.noPlace")}</FieldError>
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
        <p className="text-xs text-muted-foreground">{t("contactHintVolunteer")}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={ids.experience}>{t("experienceLabel")}</Label>
        <Textarea
          ref={experienceRef}
          id={ids.experience}
          value={experience}
          onChange={(e) => {
            setExperience(e.target.value);
            if (e.target.value.trim().length >= EXPERIENCE_MIN) fix("experience");
          }}
          maxLength={EXPERIENCE_MAX}
          rows={3}
          placeholder={t("experiencePlaceholder")}
          aria-invalid={errors.experience}
          aria-describedby={ids.experienceError}
          className="min-h-24 rounded-xl bg-card/90 px-3.5 py-3 text-base leading-relaxed"
        />
        <FieldError id={ids.experienceError}>{errors.experience && t("errors.experienceTooShort")}</FieldError>
        <p className="text-xs text-muted-foreground">{t("experienceHint")}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor={ids.availability}>
          {t("availabilityLabel")}
          <span className="font-normal text-muted-foreground">{t("optional")}</span>
        </Label>
        <Input
          id={ids.availability}
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          maxLength={AVAILABILITY_MAX}
          placeholder={t("availabilityPlaceholder")}
          className={INPUT}
        />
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
          {t("consentVolunteer")}
        </Checkbox>
        <FieldError id={ids.consentError}>{errors.consent && t("errors.noConsent")}</FieldError>
      </div>

      <Honeypot value={honeypot} onChange={setHoneypot} />
      {serverError && <ServerErrorAlert>{t(`errors.${serverError}`)}</ServerErrorAlert>}

      <Button type="submit" size="lg" disabled={submitting} className="h-12 w-full rounded-full text-base">
        <HeartHandshake aria-hidden />
        {submitting ? t("submitting") : t("submitOffer")}
      </Button>
    </form>
  );
}
