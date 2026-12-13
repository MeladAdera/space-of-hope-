import { ShieldCheck, Sprout, Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useId } from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import type { CityOption } from "@/features/cities/city-option";
import { cn } from "@/lib/utils";
import { SERVICES, STEPS } from "../data";
import { SeedPlanter } from "./seed-planter";
import { ServiceActions } from "./service-actions";

/**
 * The Free services page: volunteers offer help, people ask for it, and we connect them.
 * The hero keeps the turning planter. The two forms open in sheets (ServiceActions).
 */
export function ServicesPage({ cities, volunteers }: { cities: CityOption[]; volunteers: number }) {
  const t = useTranslations("Services");
  const titleId = useId();
  const listId = useId();
  const stepsId = useId();

  return (
    <Container className="pt-6 pb-16 lg:pt-10">
      {/* ---- Hero: the words, the two ways in, and the turning planter ---- */}
      <section aria-labelledby={titleId} className="grid items-center gap-6 lg:grid-cols-[1fr_auto] lg:gap-16">
        <figure className="order-first flex overflow-x-clip flex-col items-center lg:order-none lg:col-start-2 lg:row-start-1">
          <SeedPlanter className="animate-in duration-700 fade-in zoom-in-95" />
          <figcaption className="-mt-2 font-heading text-base text-muted-foreground lg:text-lg">
            {t("seedCaption")}
          </figcaption>
        </figure>

        <div className="flex flex-col items-start gap-4 text-start lg:col-start-1 lg:row-start-1">
          {volunteers > 0 && (
            <span className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card px-3 py-1 text-sm font-medium">
              <Users className="size-4 text-better" aria-hidden />
              {t("volunteersJoined", { count: volunteers })}
            </span>
          )}
          <p className="text-sm font-medium text-better">{t("eyebrow")}</p>
          <h1 id={titleId} className="font-heading text-4xl leading-snug font-medium md:text-5xl">
            {t("title")}
          </h1>
          <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">{t("lead")}</p>
          <ServiceActions cities={cities} className="mt-2 max-w-[40rem]" />
        </div>
      </section>

      {/* ---- The services ---- */}
      <section aria-labelledby={listId} className="mt-14 lg:mt-20">
        <h2 id={listId} className="font-heading text-2xl font-medium md:text-3xl">
          {t("comingTitle")}
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ key, Icon }, i) => (
            <li
              key={key}
              className="flex animate-in gap-3 rounded-2xl border bg-card p-4 fill-mode-both duration-500 fade-in slide-in-from-bottom-2"
              style={{ animationDelay: `${300 + i * 70}ms` }}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary">
                <Icon className="size-5" strokeWidth={1.7} aria-hidden />
              </span>
              <div>
                <p className="font-medium">{t(`items.${key}.name`)}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{t(`items.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- How it works ---- */}
      <section aria-labelledby={stepsId} className="mt-14 lg:mt-20">
        <h2 id={stepsId} className="font-heading text-2xl font-medium md:text-3xl">
          {t("stepsTitle")}
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step} className="flex gap-4 md:flex-col md:gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-heading text-lg text-primary-foreground">
                {i + 1}
              </span>
              <div>
                <p className="font-medium">{t(`steps.${step}.title`)}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{t(`steps.${step}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- Safety and privacy ---- */}
      <section className="mt-14 flex gap-4 rounded-3xl border bg-card p-6 lg:mt-20 lg:p-8">
        <ShieldCheck className="mt-1 size-7 shrink-0 text-better" aria-hidden />
        <div className="space-y-2">
          <h2 className="font-heading text-xl font-medium md:text-2xl">{t("safetyTitle")}</h2>
          <p className="leading-relaxed text-muted-foreground">{t("safetyBody")}</p>
          <p className="leading-relaxed text-muted-foreground">{t("privacyBody")}</p>
        </div>
      </section>

      {/* ---- Meanwhile: the tree ---- */}
      <div className="mt-6 flex flex-col items-start gap-4 rounded-3xl bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between lg:p-8">
        <div>
          <p className="font-heading text-xl font-medium md:text-2xl">{t("meanwhileTitle")}</p>
          <p className="mt-1 text-muted-foreground">{t("meanwhileBody")}</p>
        </div>
        <Link href="/#plant" className={cn(buttonVariants({ size: "lg" }), "h-11 gap-2 px-5 text-base")}>
          <Sprout aria-hidden />
          {t("plant")}
        </Link>
      </div>
    </Container>
  );
}
