"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { LogoMark } from "@/components/layout/logo-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api/http";
import { adminApi } from "../api";

export function AdminLogin({ onLogin }: { onLogin: (token: string) => void }) {
  const t = useTranslations("Admin");
  const inputId = useId();
  const errorId = useId();
  const [token, setToken] = useState("");
  const [visible, setVisible] = useState(false);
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
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-4 max-w-sm rounded-[28px] border bg-card p-6 shadow-[0_24px_48px_-32px_rgb(11_51_34/0.35)] sm:mt-10 sm:p-8"
    >
      <LogoMark size={48} />
      <h1 className="mt-4 font-heading text-3xl font-medium">{t("title")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("loginHint")}</p>

      <div className="mt-6 space-y-2">
        <Label htmlFor={inputId}>{t("tokenLabel")}</Label>
        <div className="relative">
          <Input
            id={inputId}
            type={visible ? "text" : "password"}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoComplete="current-password"
            required
            dir="ltr"
            aria-invalid={error === "wrongToken" || undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-12 rounded-xl bg-background pe-12 text-base"
          />
          {/* The eye sits at the end of the field; the field is LTR, so "end" is its right side. */}
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={t(visible ? "hideToken" : "showToken")}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      <Button type="submit" disabled={busy || !token} className="mt-6 h-12 w-full rounded-full text-base">
        {busy && <Loader2 className="animate-spin" aria-hidden />}
        {t("login")}
      </Button>
    </form>
  );
}
