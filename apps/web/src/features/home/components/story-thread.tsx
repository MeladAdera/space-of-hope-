"use client";

import { useEffect, useRef, useState } from "react";
import { useReadingLine } from "@/lib/use-reading-line";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

/** Where the line starts, below the top of the story. */
const LINE_START = 12;

/**
 * The "thread": a thin line on the end side of the page that grows as you scroll.
 * Its end meets the ending tree, which continues the same line.
 */
export function StoryThread({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="relative">
      {children}
      <ThreadLine containerRef={ref} />
    </div>
  );
}

// Kept apart so that scrolling re-renders only the line, not the whole story.
function ThreadLine({ containerRef }: { containerRef: React.RefObject<HTMLDivElement | null> }) {
  const { past, height } = useReadingLine(containerRef);
  const reduceMotion = useReducedMotion();
  const full = height - LINE_START;
  const length = reduceMotion ? full : Math.max(0, Math.min(past - LINE_START, full));

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-e-6.5 w-0.5 rounded-full bg-primary transition-[height] duration-200 ease-linear"
      style={{ top: LINE_START, height: length }}
    />
  );
}

type LeafVariant = "solid" | "outline" | "mine";

interface ThreadLeafProps {
  /** Distance (px) from the top of the parent section. */
  top: number;
  variant: LeafVariant;
  /** Which side of the line it grows on. */
  side: "inside" | "outside";
  /** Grow only when this is true, as well as when scrolled to. Default true. */
  when?: boolean;
}

/** A small leaf on the thread. It grows when the reading line passes it. */
export function ThreadLeaf({ top, variant, side, when = true }: ThreadLeafProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The bottom margin puts the trigger at the same 72% reading line as the thread.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also when already above the screen (the visitor scrolled past before the page loaded).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setReached(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -28% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const grown = reached && when;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none absolute size-5.5 transition-[scale] duration-700 ease-[cubic-bezier(.2,.9,.3,1.3)]",
        // "inside" grows toward the text, "outside" toward the page edge. Origin = where it touches the line.
        side === "inside"
          ? "inset-e-7 origin-bottom-left ltr:origin-bottom-right"
          : "inset-e-1.25 origin-bottom-right ltr:origin-bottom-left",
        grown ? "scale-100" : "scale-0",
      )}
      style={{ top }}
    >
      {/* The drawings point to the physical left/right, so flip them for left-to-right languages. */}
      <svg width="22" height="22" viewBox="0 0 22 22" className="ltr:-scale-x-100">
        {variant === "outline" ? (
          <path d="M21 21C21 9 13 1 1 1c0 12 8 20 20 20z" fill="none" stroke="var(--primary)" strokeWidth="2" />
        ) : (
          <path
            d="M1 21C1 9 9 1 21 1c0 12-8 20-20 20z"
            fill={variant === "mine" ? "var(--leaf)" : "var(--primary)"}
          />
        )}
      </svg>
    </div>
  );
}
