import Link from "next/link";
import { useTranslations } from "next-intl";
import { Container } from "./container";
import { LogoMark } from "./logo-mark";

export function SiteHeader() {
  const t = useTranslations("Common");

  return (
    <header>
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-[17px] font-medium">
          <LogoMark />
          {t("appName")}
        </Link>
        <Link
          href="/about"
          className="flex min-h-11 items-center text-sm underline decoration-leaf underline-offset-[5px] hover:decoration-2"
        >
          {t("about")}
        </Link>
      </Container>
    </header>
  );
}
