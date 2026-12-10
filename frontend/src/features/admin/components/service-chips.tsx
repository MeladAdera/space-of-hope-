"use client";

import { useTranslations } from "next-intl";
import { SERVICE_ICON } from "@/features/services/data";
import type { ServiceKind } from "@/lib/api/types";

/** Small chips with each service's icon and name. */
export function ServiceChips({ services }: { services: ServiceKind[] }) {
  const t = useTranslations("Services.items");
  return (
    <ul className="flex flex-wrap gap-1.5">
      {services.map((s) => {
        const Icon = SERVICE_ICON[s];
        return (
          <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">
            <Icon className="size-3.5 text-better" aria-hidden />
            {t(`${s}.name`)}
          </li>
        );
      })}
    </ul>
  );
}
