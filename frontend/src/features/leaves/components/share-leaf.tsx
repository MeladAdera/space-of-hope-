"use client";

import { ImageDown, Loader2, Share2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { CityOption } from "@/features/cities/city-option";
import { getDirection } from "@/i18n/config";
import { getPathname } from "@/i18n/navigation";
import type { Leaf } from "@/lib/api/types";
import { shareLink, shareOrDownloadFile } from "@/lib/share";
import { cn } from "@/lib/utils";
import { drawnKind } from "../leaf-look";
import { leafPath } from "../leaf-link";
import { makeStoryImage } from "../story-image";

export type SharedLeaf = Pick<Leaf, "id" | "kind" | "body" | "displayName" | "resolved">;

/** Two buttons: a Story image of the leaf (shared or saved), and the leaf's link. */
export function ShareLeaf({ leaf, city, className }: { leaf: SharedLeaf; city: CityOption; className?: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const [making, setMaking] = useState(false);

  async function shareImage() {
    setMaking(true);
    try {
      const blob = await makeStoryImage(
        {
          drawn: drawnKind(leaf),
          kind: leaf.kind,
          body: leaf.body,
          author: leaf.displayName ?? t("Common.anonymous"),
          cityName: city.name,
        },
        {
          dir: getDirection(locale),
          appName: t("Common.appName"),
          kindLabel: t(`LeafKind.${leaf.kind}`),
          question: t("ShareLeaf.storyQuestion"),
          cta: t("ShareLeaf.storyCta", { host: window.location.host }),
        },
      );
      const file = new File([blob], `masahat-amal-${city.slug}.png`, { type: "image/png" });
      if ((await shareOrDownloadFile(file)) === "downloaded") toast.success(t("ShareLeaf.saved"));
    } catch {
      toast.error(t("ShareLeaf.imageError"));
    } finally {
      setMaking(false);
    }
  }

  async function shareUrl() {
    const outcome = await shareLink({
      title: t("Metadata.leafTitle", { city: city.name }),
      text: t("ShareLeaf.linkText", { city: city.name }),
      // With the language, so the link opens in the language it was shared from.
      url: new URL(getPathname({ href: leafPath(city.slug, leaf.id), locale }), window.location.origin).href,
    });
    if (outcome === "copied") toast.success(t("ShareLeaf.copied"));
    if (outcome === "failed") toast.error(t("ShareLeaf.copyError"));
  }

  return (
    <div className={cn("flex flex-wrap justify-center gap-2", className)}>
      <Button onClick={shareImage} disabled={making} className="h-11 rounded-full px-5">
        {making ? <Loader2 className="animate-spin" aria-hidden /> : <ImageDown aria-hidden />}
        {making ? t("ShareLeaf.making") : t("ShareLeaf.story")}
      </Button>
      <Button variant="outline" onClick={shareUrl} className="h-11 rounded-full px-5">
        <Share2 aria-hidden />
        {t("ShareLeaf.link")}
      </Button>
    </div>
  );
}
