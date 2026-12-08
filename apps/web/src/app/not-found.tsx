import Link from "next/link";
import { useTranslations } from "next-intl";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  const t = useTranslations();

  return (
    <Container className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="font-heading text-3xl font-medium">{t("NotFound.title")}</h1>
      <p className="text-muted-foreground">{t("NotFound.body")}</p>
      <Link href="/" className={buttonVariants({ variant: "outline" })}>
        {t("Common.backHome")}
      </Link>
    </Container>
  );
}
