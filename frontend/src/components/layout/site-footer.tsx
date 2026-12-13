import { Sprout } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AUTHOR } from "@/features/about/author";
import { Container } from "./container";
import { LanguageSwitcher } from "./language-switcher";
import { LogoMark } from "./logo-mark";
import { cn } from "@/lib/utils";

const LINK = "text-sm text-leaf-soft/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline";

/**
 * One calm dark green band. Desktop: the name (start) · «صمّمها وبرمجها ميلاد عديرة» (middle) · the links (end).
 * Phone: the same three, centered and stacked.
 */
export function SiteFooter() {
  const locale = useLocale();
  const t = useTranslations("Common");
  const tAbout = useTranslations("About");

  return (
    <footer data-site-footer className="bg-soil text-leaf-soft">
      <Container className="grid items-center gap-6 py-8 text-center md:grid-cols-3 md:gap-4 md:text-start">
        <div className="flex flex-col items-center gap-1 md:items-start">
          <Link href="/" className="flex items-center gap-2 font-medium text-primary-foreground">
            <LogoMark size={28} />
            {t("appName")}
          </Link>
          <p className="text-xs text-leaf-soft/60">{t("independent")}</p>
        </div>

        {/* The maker, in the middle: a small pill. The name in the light weight. */}
        <div className="order-last flex justify-center md:order-none">
          <a
            href={AUTHOR.instagram}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full border border-leaf-soft/20 py-1.5 ps-2.5 pe-3.5 text-sm transition-colors hover:border-leaf-soft/45 hover:bg-leaf-soft/10 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Sprout className="size-4 text-leaf" aria-hidden />
            <span className="text-leaf-soft/70">{tAbout("madeBy")}</span>
            <span className="font-light text-primary-foreground">{locale === "ar" ? AUTHOR.nameAr : AUTHOR.name}</span>
            <span className="sr-only"> {tAbout("newTab")}</span>
          </a>
        </div>

        <nav
          aria-label={t("footerNav")}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-end"
        >
          <Link href="/services" className={LINK}>
            {t("services")}
          </Link>
          <Link href="/about" className={LINK}>
            {t("about")}
          </Link>
          <Link href="/about#privacy" className={LINK}>
            {t("privacy")}
          </Link>
          <LanguageSwitcher className={cn(LINK, "inline-flex")} />
        </nav>
      </Container>
    </footer>
  );
}
