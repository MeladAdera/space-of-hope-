import { Sprout } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Container } from "./container";

export function SiteHeader() {
  const t = useTranslations("Common");

  return (
    <header className="border-b border-border/70 bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70 sticky top-0 z-40">
      <Container className="flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-medium">
          <Sprout className="size-5 text-better" aria-hidden />
          {t("appName")}
        </Link>
        <span className="hidden text-sm text-muted-foreground sm:block">{t("tagline")}</span>
      </Container>
    </header>
  );
}
