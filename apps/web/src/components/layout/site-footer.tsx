import { useTranslations } from "next-intl";
import { Container } from "./container";

export function SiteFooter() {
  const t = useTranslations("Common");

  return (
    <footer className="mt-16 border-t border-border/70 py-8 text-sm text-muted-foreground">
      <Container className="flex flex-col items-center gap-1 text-center">
        <p className="font-heading text-base text-foreground">{t("appName")}</p>
        <p>{t("tagline")}</p>
      </Container>
    </footer>
  );
}
