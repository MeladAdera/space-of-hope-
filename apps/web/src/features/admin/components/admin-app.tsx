"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LEAF_STATUSES } from "@/lib/api/types";
import { useAdminToken } from "../use-admin-token";
import { AdminLeafPanel } from "./admin-leaf-panel";
import { AdminLogin } from "./admin-login";

export function AdminApp() {
  const t = useTranslations("Admin");
  const { token, ready, login, logout } = useAdminToken();

  if (!ready) return null;
  if (!token) return <AdminLogin onLogin={login} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-heading text-2xl font-medium sm:text-3xl">{t("title")}</h1>
        <Button variant="ghost" onClick={logout}>
          <LogOut className="ltr:rotate-180" aria-hidden />
          {t("logout")}
        </Button>
      </div>

      {/* Hidden tabs are unmounted, so each tab loads fresh data when it opens. */}
      <Tabs defaultValue="pending">
        <TabsList className="h-10 w-full sm:w-fit">
          {LEAF_STATUSES.map((status) => (
            <TabsTrigger key={status} value={status} className="px-3">
              {t(`tabs.${status}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        {LEAF_STATUSES.map((status) => (
          <TabsContent key={status} value={status} className="pt-2">
            <AdminLeafPanel token={token} status={status} onUnauthorized={logout} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
