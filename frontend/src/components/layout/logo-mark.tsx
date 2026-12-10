/**
 * The logo: a sprout in a light green circle.
 * The same drawing, light on dark green, is the favicon (`app/icon.svg`) and the
 * phone icon. Source files and how the icons were made: `docs/identity.md`.
 */
export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="31" fill="#e7f5ce" />
      <g transform="matrix(1.22 0 0 1.22 -8.26 -10.92)">
        <path d="M32 52V35" stroke="#124b31" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 36c0-10 7-16 16-16 0 10-7 16-16 16z" fill="#124b31" />
        <path d="M32 41c0-8-6-13-14-13 0 8 6 13 14 13z" fill="#9dc27a" />
      </g>
    </svg>
  );
}
