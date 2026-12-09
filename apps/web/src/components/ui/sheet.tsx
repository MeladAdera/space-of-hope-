"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Read by screen readers. Hide it visually with titleHidden when the content has its own heading. */
  title: string;
  titleHidden?: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * A sheet that slides up from the bottom on phones, and a centered card from tablet up.
 * Built on Base UI Dialog: focus is trapped inside, Escape and the backdrop close it.
 */
export function Sheet({ open, onOpenChange, title, titleHidden, children, className }: SheetProps) {
  const t = useTranslations("Common");

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-soil/40 backdrop-blur-[2px] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed z-50 overflow-y-auto overscroll-contain bg-background shadow-[0_-20px_60px_-30px_rgb(11_51_34/0.5)] outline-none",
            // Phone: a sheet from the bottom, with a grab bar.
            "inset-x-0 bottom-0 max-h-[88svh] rounded-t-[28px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] transition-[translate,opacity,scale] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] data-ending-style:translate-y-full data-starting-style:translate-y-full",
            // Tablet and desktop: a card in the middle.
            "md:inset-x-auto md:left-1/2 md:top-1/2 md:bottom-auto md:max-h-[85svh] md:w-[min(34rem,calc(100vw-3rem))] md:-translate-y-1/2 md:rounded-[28px] md:p-7 md:-translate-x-1/2 md:data-ending-style:-translate-y-[46%] md:data-ending-style:scale-97 md:data-ending-style:opacity-0 md:data-starting-style:-translate-y-[46%] md:data-starting-style:scale-97 md:data-starting-style:opacity-0",
            "motion-reduce:transition-none",
            className,
          )}
        >
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border md:hidden" aria-hidden />
          <div className="mb-2 flex items-start justify-between gap-4">
            <Dialog.Title className={cn("font-heading text-xl font-medium", titleHidden && "sr-only")}>
              {title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={t("close")}
              className="-me-2 -mt-1 ms-auto flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
