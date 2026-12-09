"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Tag = "div" | "p" | "h2" | "article" | "li";

interface Props extends React.HTMLAttributes<HTMLElement> {
  as?: Tag;
  /** Seconds to wait before showing, to stagger a list. */
  delay?: number;
}

/** Fades and lifts its content in, once, when it scrolls into view. */
export function Reveal({ as: Component = "div", delay = 0, className, style, ...props }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also when already above the screen (the visitor scrolled past before the page loaded).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Component
      // One ref type for every tag this component allows.
      ref={ref as React.Ref<never>}
      className={cn(
        "transition-[opacity,translate] duration-900 ease-out",
        !shown && "translate-y-4 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
        className,
      )}
      style={{ transitionDelay: `${delay}s`, ...style }}
      {...props}
    />
  );
}
