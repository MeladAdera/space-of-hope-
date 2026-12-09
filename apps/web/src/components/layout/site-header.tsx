import Link from "next/link";
import { useTranslations } from "next-intl";
import { Container } from "./container";
import { LogoMark } from "./logo-mark";

const NAV_LINK =
  "flex min-h-11 items-center text-sm underline decoration-leaf underline-offset-[5px] hover:decoration-2";

export function SiteHeader() {
  const t = useTranslations("Common");

  return (
    <header>
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 text-[17px] font-medium">
          <LogoMark />
          {t("appName")}
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6" aria-label={t("mainNav")}>
          <Link href="/services" className={NAV_LINK}>
            {t("services")}
            {/* A small green dot: this page is "coming soon". */}
            <span className="ms-1.5 size-1.5 rounded-full bg-better" aria-hidden />
            <span className="sr-only"> ({t("soon")})</span>
          </Link>
          <Link href="/about" className={NAV_LINK}>
            {t("about")}
          </Link>
        </nav>
      </Container>
    </header>
  );
}
