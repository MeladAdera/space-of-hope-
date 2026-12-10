"use client";

import { RotateCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** The three states of an admin list before it has rows: loading, failed, empty. */

export function ListLoading() {
  return (
    <div aria-busy className="grid gap-3 md:grid-cols-2">
      <Skeleton className="h-56 rounded-[24px]" />
      <Skeleton className="h-56 rounded-[24px]" />
    </div>
  );
}

export function ListFailed({ message, onRetry }: { message: string; onRetry: () => void }) {
  const tc = useTranslations("Common");
  return (
    <div className="flex flex-col items-center gap-4 rounded-[24px] border border-dashed p-10 text-center">
      <p className="text-muted-foreground">{message}</p>
      <Button variant="outline" className="h-11 rounded-full px-6" onClick={onRetry}>
        <RotateCw aria-hidden />
        {tc("tryAgain")}
      </Button>
    </div>
  );
}

export function ListEmpty({ message }: { message: string }) {
  return <p className="rounded-[24px] border border-dashed p-10 text-center text-muted-foreground">{message}</p>;
}
