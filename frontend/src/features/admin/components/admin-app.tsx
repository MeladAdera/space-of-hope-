"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiError } from "@/lib/api/http";
import { LEAF_STATUSES, type LeafStatus } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { adminApi } from "../api";
import { useAdminToken } from "../use-admin-token";
import { AdminLeafPanel } from "./admin-leaf-panel";
import { AdminLogin } from "./admin-login";

export function AdminApp() {
  const { token, ready, login, logout } = useAdminToken();

  if (!ready) return null;
  if (!token) return <AdminLogin onLogin={login} />;
  return <AdminPanel token={token} onLogout={logout} />;
}

function AdminPanel({ token, onLogout }: { token: string; onLogout: () => void }) {
  const t = useTranslations("Admin");
  const [counts, setCounts] = useState<Record<LeafStatus, number> | null>(null);

  const refreshCounts = useCallback(() => {
    adminApi
      .counts(token)
      .then(setCounts)
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) onLogout();
      });
  }, [token, onLogout]);

  useEffect(refreshCounts, [refreshCounts]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-medium sm:text-4xl">{t("title")}</h1>
        <Button variant="ghost" className="h-11 rounded-full px-4" onClick={onLogout}>
          <LogOut className="ltr:rotate-180" aria-hidden />
          {t("logout")}
        </Button>
      </div>

      {/* Hidden tabs are unmounted, so each tab loads fresh data when it opens. */}
      <Tabs defaultValue="pending" className="gap-5">
        {/* Sticky on phones, just under the sticky site header (h-16), so the tabs stay in reach. */}
        <div className="sticky top-16 z-20 -mx-4 bg-background/90 px-4 py-2 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <TabsList className="h-auto w-full gap-1 rounded-full bg-muted p-1 sm:w-fit">
            {LEAF_STATUSES.map((status) => (
              <TabsTrigger
                key={status}
                value={status}
                className="h-10 gap-2 rounded-full px-3 text-[13px] data-active:bg-card data-active:text-foreground sm:px-5 sm:text-sm"
              >
                {t(`tabs.${status}`)}
                {counts && (
                  <span
                    className={cn(
                      "min-w-6 rounded-full px-1.5 text-xs leading-6 tabular-nums",
                      // Waiting leaves are the work to do, so their count stands out.
                      status === "pending" && counts.pending > 0
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground",
                    )}
                  >
                    {counts[status]}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {LEAF_STATUSES.map((status) => (
          <TabsContent key={status} value={status}>
            <AdminLeafPanel token={token} status={status} onUnauthorized={onLogout} onChanged={refreshCounts} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
