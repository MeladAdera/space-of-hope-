import Link from "next/link";
import { useTranslations } from "next-intl";
import { AUTHOR } from "@/features/about/author";
import { Container } from "./container";

export function SiteFooter() {
  const t = useTranslations("Common");

  return (
    <footer data-site-footer className="bg-soil pt-6 pb-7 text-leaf-soft">
      <Container className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <p className="font-medium text-primary-foreground">{t("appName")}</p>
          <nav className="flex gap-4 text-[13px]" aria-label={t("footerNav")}>
            <Link href="/services" className="underline underline-offset-4 hover:text-primary-foreground">
              {t("services")}
            </Link>
            <Link href="/about" className="underline underline-offset-4 hover:text-primary-foreground">
              {t("about")}
            </Link>
            <Link href="/about#privacy" className="underline underline-offset-4 hover:text-primary-foreground">
              {t("privacy")}
            </Link>
          </nav>
        </div>
        <div className="flex items-center justify-between gap-4 text-xs text-leaf-soft/70">
          <p>{t("independent")}</p>
          <a
            href={AUTHOR.instagram}
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="underline underline-offset-4 hover:text-primary-foreground"
          >
            © 2026 melad.dev
          </a>
        </div>
      </Container>
    </footer>
  );
}
