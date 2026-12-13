import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useId } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, BriefcaseBusiness, GraduationCap, HandHeart, PencilLine, Search, ShieldCheck, Sprout, Users } from "lucide-react";
import { Container } from "@/components/layout/container";
import { LogoMark } from "@/components/layout/logo-mark";
import { buttonVariants } from "@/components/ui/button";
import wide from "@/features/home/images/wide.jpg";
import { KindIcon } from "@/features/leaves/components/kind-icon";
import { cn } from "@/lib/utils";
import { AUTHOR } from "../author";
import { InstagramIcon, LinkedInIcon } from "./brand-icons";

const STEPS = [
  { key: "write", icon: <PencilLine className="size-5" strokeWidth={1.8} /> },
  { key: "review", icon: <Search className="size-5" strokeWidth={1.8} /> },
  { key: "grow", icon: <KindIcon kind="wish" className="size-6" /> },
] as const;

/** What the platform itself will offer. Only «خدمات مجانية» has a page so far. */
const OFFERS = [
  { key: "services", Icon: HandHeart, href: "/services" },
  { key: "jobs", Icon: BriefcaseBusiness },
  { key: "courses", Icon: GraduationCap },
  { key: "initiatives", Icon: Users },
] as const;

const RULES = ["place", "names", "better", "respect", "compare"] as const;

/** Section titles share one look. */
const H2 = "font-heading text-2xl font-medium md:text-3xl";

/** The About page: the story, how it works, the rules, privacy, the promise, and who made it. */
export function AboutPage() {
  const t = useTranslations("About");
  const ids = { title: useId(), how: useId(), offer: useId(), rules: useId(), privacy: useId(), promise: useId() };

  return (
    <Container className="pt-8 pb-16 lg:pt-14">
      {/* ---- The story ---- */}
      <section aria-labelledby={ids.title} className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="max-w-[38rem]">
          <LogoMark size={44} />
          <p className="mt-4 text-sm text-muted-foreground">{t("eyebrow")}</p>
          <h1 id={ids.title} className="mt-1 font-heading text-[32px] leading-snug font-medium md:text-5xl md:leading-snug">
            {t("title")}
          </h1>
          <div className="mt-5 space-y-4 font-heading text-lg leading-loose text-card-foreground md:text-xl md:leading-loose">
            <p>{t("story.p1")}</p>
            <p>{t("story.p2")}</p>
            <p>{t.rich("story.p3", { b: (chunks) => <strong className="font-medium text-foreground">{chunks}</strong> })}</p>
          </div>
        </div>

        {/* Desktop: a photo in a paper frame, with the founding question pinned on it like a leaf. */}
        <figure className="relative mx-auto hidden w-full max-w-md lg:block" aria-hidden>
          <div className="rotate-2 rounded-[20px] bg-card p-3 shadow-[0_24px_48px_-24px_rgb(11_51_34/0.35)] ring-1 ring-border">
            <Image
              src={wide}
              alt=""
              placeholder="blur"
              sizes="28rem"
              className="aspect-[4/5] w-full rounded-xl object-cover"
              style={{ objectPosition: "62% 50%" }}
            />
          </div>
          <div className="absolute -start-10 bottom-10 w-56 -rotate-3 rounded-2xl bg-card p-4 shadow-lg ring-1 ring-border">
            <KindIcon kind="wish" className="size-7" />
            <p className="mt-2 font-heading text-xl leading-snug">{t("question")}</p>
          </div>
        </figure>
      </section>

      {/* ---- How it works ---- */}
      <section aria-labelledby={ids.how} className="mt-12 border-t border-sage pt-8 lg:mt-20 lg:pt-12">
        <h2 id={ids.how} className={H2}>
          {t("howTitle")}
        </h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ key, icon }) => (
            <li key={key} className="flex gap-4 md:flex-col md:gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary" aria-hidden>
                {icon}
              </span>
              <div>
                <p className="font-medium">{t(`how.${key}.title`)}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(`how.${key}.body`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- What we will offer ---- */}
      <section aria-labelledby={ids.offer} className="mt-12 lg:mt-20">
        <h2 id={ids.offer} className={H2}>
          {t("offerTitle")}
        </h2>
        <p className="mt-2 text-muted-foreground">{t("offerLead")}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFERS.map((offer) => (
            <li key={offer.key} className="flex flex-col rounded-2xl border bg-card p-5">
              <offer.Icon className="size-6 text-better" strokeWidth={1.8} aria-hidden />
              <p className="mt-3 font-medium">{t(`offer.${offer.key}.title`)}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(`offer.${offer.key}.body`)}</p>
              {"href" in offer && (
                <Link
                  href={offer.href}
                  className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-medium text-better underline-offset-4 hover:underline"
                >
                  {t("offerMore")}
                  <span className="sr-only"> {t(`offer.${offer.key}.title`)}</span>
                  <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ---- Rules and privacy: side by side from tablet up ---- */}
      <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-6 lg:mt-20">
        <section aria-labelledby={ids.rules} className="rounded-2xl border bg-card p-5 md:p-7">
          <h2 id={ids.rules} className="text-lg font-medium md:text-xl">
            {t("rulesTitle")}
          </h2>
          <ul className="mt-4 space-y-3 leading-relaxed text-card-foreground">
            {RULES.map((rule) => (
              <li key={rule} className="flex gap-3">
                <span className="mt-2.5 size-2 shrink-0 rounded-full bg-leaf" aria-hidden />
                {t(`rules.${rule}`)}
              </li>
            ))}
          </ul>
        </section>

        {/* The footer's «الخصوصية» link lands here (#privacy). */}
        <section
          id="privacy"
          aria-labelledby={ids.privacy}
          className="scroll-mt-6 md:rounded-2xl md:bg-secondary md:p-7"
        >
          <h2 id={ids.privacy} className="flex items-center gap-2 text-lg font-medium md:text-xl">
            <ShieldCheck className="size-5 text-better" strokeWidth={1.8} aria-hidden />
            {t("privacyTitle")}
          </h2>
          <p className="mt-3 leading-loose text-card-foreground">{t("privacy")}</p>
        </section>
      </div>

      {/* ---- The promise: a quiet quote ---- */}
      <section aria-labelledby={ids.promise} className="mt-12 lg:mx-auto lg:mt-20 lg:max-w-3xl lg:text-center">
        <h2 id={ids.promise} className="text-lg font-medium md:text-xl">
          {t("promiseTitle")}
        </h2>
        <p className="mt-3 font-heading text-lg leading-loose md:text-2xl md:leading-loose">{t("promise")}</p>
      </section>

      {/* ---- Who made it, and the way back to the trees ---- */}
      <div className="mt-12 flex flex-col gap-8 border-t border-sage pt-8 md:flex-row md:items-center md:justify-between lg:mt-20 lg:pt-10">
        <MakerCard />
        <Link
          href="/#plant"
          className={cn(buttonVariants({ size: "lg" }), "h-14 w-full gap-2 rounded-full text-base md:w-auto md:px-10")}
        >
          <Sprout aria-hidden />
          {t("plant")}
        </Link>
      </div>
    </Container>
  );
}

function MakerCard() {
  const t = useTranslations("About");
  const links = [
    { label: "Instagram", href: AUTHOR.instagram, Icon: InstagramIcon },
    { label: "LinkedIn", href: AUTHOR.linkedin, Icon: LinkedInIcon },
  ].filter((link) => link.href);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
      <div className="flex items-center gap-4">
        {AUTHOR.photo ? (
          <Image
            src={AUTHOR.photo}
            alt={AUTHOR.name}
            width={160}
            height={160}
            className="size-20 shrink-0 rounded-full object-cover ring-4 ring-secondary"
          />
        ) : (
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary" aria-hidden>
            <LogoMark size={40} />
          </span>
        )}
        <div>
          <p className="text-sm text-muted-foreground">{t("madeBy")}</p>
          <p className="mt-0.5 text-lg font-medium">
            {AUTHOR.website ? (
              <a
                href={AUTHOR.website}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
                className="underline decoration-leaf underline-offset-[5px] hover:decoration-2"
              >
                {AUTHOR.name}
                <span className="sr-only"> {t("newTab")}</span>
              </a>
            ) : (
              <span dir="ltr">{AUTHOR.name}</span>
            )}
          </p>
          <p className="text-sm text-muted-foreground">{AUTHOR.role}</p>
        </div>
      </div>
      {links.length > 0 && (
        <div className="flex gap-2">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }), "h-11 flex-1 gap-2 rounded-full px-6 md:flex-none")}
            >
              <link.Icon className="size-5" />
              {link.label}
              <span className="sr-only">{t("newTab")}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
