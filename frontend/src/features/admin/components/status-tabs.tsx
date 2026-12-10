"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface Props<S extends string> {
  statuses: readonly S[];
  label: (status: S) => string;
  counts: Record<S, number> | null;
  /** The tab that holds the work to do: its count stands out when it is not 0. */
  waiting: S;
  children: (status: S) => ReactNode;
}

/**
 * Tabs by status, each with its count. Used for leaves, volunteers and requests.
 * Hidden tabs are unmounted, so each tab loads fresh data when it opens.
 */
export function StatusTabs<S extends string>({ statuses, label, counts, waiting, children }: Props<S>) {
  return (
    <Tabs defaultValue={waiting} className="gap-5">
      {/* Sticky on phones, just under the sticky site header (h-16), so the tabs stay in reach. */}
      <div className="sticky top-16 z-20 -mx-4 bg-background/90 px-4 py-2 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
        <TabsList className="h-auto w-full gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:w-fit">
          {statuses.map((status) => (
            <TabsTrigger
              key={status}
              value={status}
              className="h-10 gap-2 rounded-full px-3 text-[13px] data-active:bg-card data-active:text-foreground sm:px-5 sm:text-sm"
            >
              {label(status)}
              {counts && (
                <span
                  className={cn(
                    "min-w-6 rounded-full px-1.5 text-xs leading-6 tabular-nums",
                    status === waiting && counts[status] > 0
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
      {statuses.map((status) => (
        <TabsContent key={status} value={status}>
          {children(status)}
        </TabsContent>
      ))}
    </Tabs>
  );
}
