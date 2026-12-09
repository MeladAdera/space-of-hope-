import type { LeafKind } from "@/lib/api/types";

/**
 * The drawing for each leaf kind: a leaf (wish), a bud that has not opened yet (need),
 * a flower (better). Also used on the city tree.
 */
export function KindIcon({ kind, className }: { kind: LeafKind; className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden>
      {kind === "wish" && (
        <>
          <path d="M0 12C-10 2-8-12 0-16 8-12 10 2 0 12z" fill="var(--wish)" />
          <path d="M0 10V-12" stroke="var(--background)" strokeWidth="1" opacity=".6" />
        </>
      )}
      {kind === "need" && (
        <>
          <path d="M0-13C7-6 8 4 0 9-8 4-7-6 0-13z" fill="#e6d9a8" stroke="var(--primary)" strokeWidth="1.6" />
          <path d="M-5 9C-2 13 2 13 5 9" stroke="var(--primary)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === "better" && (
        <>
          <g fill="var(--card)" stroke="var(--primary)" strokeWidth="1.4">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="0" cy="-8" rx="5" ry="8" transform={`rotate(${r})`} />
            ))}
          </g>
          <circle r="3.5" fill="var(--leaf)" />
        </>
      )}
    </svg>
  );
}
