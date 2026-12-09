import Link from "next/link";
import { useTranslations } from "next-intl";
import { AUTHOR } from "@/features/about/author";
import { Container } from "./container";
import { LogoMark } from "./logo-mark";

const LINK = "text-sm text-leaf-soft/80 underline-offset-4 transition-colors hover:text-primary-foreground hover:underline";

/**
 * One calm dark green band. Desktop: the name (start) · © 2026 melad.dev (middle) · the links (end).
 * Phone: the same three, centered and stacked.
 */
export function SiteFooter() {
  const t = useTranslations("Common");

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

        {/* The maker, in the middle. Latin text, so it reads left to right: "© 2026 melad.dev". */}
        <p dir="ltr" className="order-last text-center text-sm text-leaf-soft/60 md:order-none">
          ©&nbsp;2026{" "}
          <a
            href={AUTHOR.instagram}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary-foreground underline decoration-leaf/60 underline-offset-4 transition-colors hover:decoration-leaf"
          >
            melad.dev
          </a>
        </p>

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
        </nav>
      </Container>
    </footer>
  );
}
