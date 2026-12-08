"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/http";
import { adminApi } from "../api";

export function AdminLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const t = useTranslations();
  const inputId = useId();
  const [token, setToken] = useState("");
  const [error, setError] = useState<"wrongToken" | "actionError" | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await adminApi.checkToken(token);
      onLogin(token);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? "wrongToken" : "actionError");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-4 rounded-xl border bg-card p-6">
      <h1 className="font-heading text-2xl font-medium">{t("Admin.title")}</h1>
      <div className="space-y-2">
        <Label htmlFor={inputId}>{t("Admin.tokenLabel")}</Label>
        <Input
          id={inputId}
          type="password"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          autoComplete="current-password"
          required
          dir="ltr"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t(`Admin.${error}`)}
        </p>
      )}
      <Button type="submit" disabled={busy || !token} className="h-10 w-full">
        {t("Admin.login")}
      </Button>
    </form>
  );
}
