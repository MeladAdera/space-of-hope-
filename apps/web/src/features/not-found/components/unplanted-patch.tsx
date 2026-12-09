import { cn } from "@/lib/utils";
import "../not-found.css";

/**
 * An empty patch of soil with a seed, and the dashed outline of the sprout
 * that isn't planted yet. Decorative.
 */
export function UnplantedPatch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" className={cn("overflow-visible", className)} aria-hidden>
      {/* Soft shadow and the mound of soil. */}
      <ellipse cx="120" cy="170" rx="96" ry="14" fill="var(--sage)" opacity="0.6" />
      <path d="M36 168 C60 134 180 134 204 168 Z" fill="var(--soil)" />
      <path d="M54 160 C80 140 160 140 186 160" stroke="#3b5a3f" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* The sprout that isn't there yet: a dashed outline. */}
      <g
        className="nf-ghost"
        stroke="var(--leaf)"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M120 140 C120 110 119 90 121 62" />
        <path d="M120 104 C102 104 84 94 80 72 C102 70 117 84 120 104Z" />
        <path d="M121 88 C139 88 158 76 162 54 C140 53 124 68 121 88Z" />
      </g>

      {/* The seed, half in the soil. */}
      <g className="nf-seed">
        <ellipse cx="120" cy="142" rx="9" ry="6.5" fill="#8a5a12" transform="rotate(-18 120 142)" />
        <path d="M114 141 C117 138 122 137 126 139" stroke="#c9a06a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>

      {/* A few specks in the air. */}
      <circle cx="70" cy="58" r="3" fill="var(--leaf-soft)" />
      <circle cx="178" cy="96" r="2.5" fill="var(--leaf-soft)" />
      <circle cx="58" cy="112" r="2" fill="var(--leaf)" opacity="0.6" />
    </svg>
  );
}
