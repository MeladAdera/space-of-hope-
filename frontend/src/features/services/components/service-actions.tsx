"use client";

import { HeartHandshake, LifeBuoy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import type { CityOption } from "@/features/cities/city-option";
import { cn } from "@/lib/utils";
import { HelpRequestForm } from "./help-request-form";
import { VolunteerForm } from "./volunteer-form";

type Form = "offer" | "ask";

const ACTION =
  "group flex min-h-20 flex-1 items-center gap-4 rounded-3xl border p-4 text-start transition-colors focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none sm:min-w-64";

/** The two ways in: «أريد أن أساعد» and «أحتاج مساعدة». Each opens its form in a sheet. */
export function ServiceActions({ cities, className }: { cities: CityOption[]; className?: string }) {
  const t = useTranslations("Services");
  const [open, setOpen] = useState<Form | null>(null);
  // Keeps the form in the sheet while it slides away, and gives a fresh form the next time.
  const [shown, setShown] = useState<{ form: Form; key: number }>({ form: "offer", key: 0 });

  function show(form: Form) {
    setShown((s) => ({ form, key: s.key + 1 }));
    setOpen(form);
  }
  const close = () => setOpen(null);

  return (
    <>
      <div className={cn("flex w-full flex-col gap-3 sm:flex-row", className)}>
        <button type="button" onClick={() => show("offer")} className={cn(ACTION, "border-primary bg-primary text-primary-foreground hover:bg-primary/90")}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-foreground/15">
            <HeartHandshake className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block text-lg font-medium">{t("offerCta")}</span>
            <span className="block text-sm opacity-80">{t("offerHint")}</span>
          </span>
        </button>
        <button type="button" onClick={() => show("ask")} className={cn(ACTION, "bg-card hover:bg-secondary")}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-primary">
            <LifeBuoy className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block text-lg font-medium">{t("askCta")}</span>
            <span className="block text-sm text-muted-foreground">{t("askHint")}</span>
          </span>
        </button>
      </div>

      <Sheet
        open={open !== null}
        onOpenChange={(o) => !o && close()}
        title={shown.form === "offer" ? t("offerCta") : t("askCta")}
        titleHidden
      >
        {shown.form === "offer" ? (
          <VolunteerForm key={shown.key} cities={cities} onClose={close} />
        ) : (
          <HelpRequestForm key={shown.key} cities={cities} onClose={close} />
        )}
      </Sheet>
    </>
  );
}
