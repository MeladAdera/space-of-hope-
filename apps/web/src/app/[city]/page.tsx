import { ArrowRight, Sprout } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCity } from "@/features/cities/data";
import { LeafList } from "@/features/leaves/components/leaf-list";
import { PlantLeafForm } from "@/features/leaves/components/plant-leaf-form";
import { localized } from "@/lib/localized";
import { cn } from "@/lib/utils";

const PLANT_FORM_ID = "plant";

export async function generateMetadata({ params }: PageProps<"/[city]">): Promise<Metadata> {
  const { city: slug } = await params;
  const [city, locale, t] = await Promise.all([
    getCity(slug),
    getLocale(),
    getTranslations("Metadata"),
  ]);
  if (!city) return {};
  const name = localized(city.name, locale);
  return { title: t("cityTitle", { city: name }), description: t("cityDescription", { city: name }) };
}

export default function CityPage({ params }: PageProps<"/[city]">) {
  return (
    <Suspense fallback={<CityPageSkeleton />}>
      <CityView params={params} />
    </Suspense>
  );
}

async function CityView({ params }: Pick<PageProps<"/[city]">, "params">) {
  const { city: slug } = await params;
  const [city, locale, t] = await Promise.all([getCity(slug), getLocale(), getTranslations()]);
  if (!city) notFound();
  const name = localized(city.name, locale);

  return (
    <Container className="space-y-8 py-8 sm:py-12">
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowRight className="size-4 ltr:rotate-180" aria-hidden />
          {t("City.changeCity")}
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{t("City.eyebrow")}</p>
            <h1 className="font-heading text-3xl font-medium sm:text-4xl">
              {t("City.title", { city: name })}
            </h1>
          </div>
          {/* On small screens the form is below the list, so this jumps to it. */}
          <a
            href={`#${PLANT_FORM_ID}`}
            className={cn(buttonVariants({ size: "lg" }), "h-10 rounded-full px-5 lg:hidden")}
          >
            <Sprout aria-hidden />
            {t("City.plantCta")}
          </a>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section aria-labelledby="leaves-heading">
          <h2 id="leaves-heading" className="sr-only">
            {t("City.eyebrow")}
          </h2>
          <LeafList citySlug={city.slug} />
        </section>
        <aside id={PLANT_FORM_ID} className="scroll-mt-20 lg:sticky lg:top-20">
          <PlantLeafForm citySlug={city.slug} cityName={name} />
        </aside>
      </div>
    </Container>
  );
}

function CityPageSkeleton() {
  return (
    <Container className="space-y-8 py-8 sm:py-12">
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </Container>
  );
}
