/*
 * The Instagram and LinkedIn logos, drawn in the site's own colours (deep green tile, cream
 * lines) instead of the brand colours, so they sit quietly with the rest of the page.
 * Decorative: the button text says the name.
 */

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="6.5" fill="var(--primary)" />
      <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="var(--primary-foreground)" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="var(--primary-foreground)" strokeWidth="1.8" />
      <circle cx="16.4" cy="7.6" r="1.1" fill="var(--leaf)" />
    </svg>
  );
}

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="5" fill="var(--primary)" />
      <circle cx="6.9" cy="6.9" r="1.8" fill="var(--primary-foreground)" />
      <rect x="5.3" y="9.6" width="3.2" height="9.4" fill="var(--primary-foreground)" />
      <path
        d="M10.8 9.6h3.05v1.3c.45-.8 1.5-1.55 3.05-1.55 3.2 0 3.8 2.1 3.8 4.85V19h-3.2v-4.2c0-1.1-.1-2.4-1.6-2.4-1.55 0-1.9 1.15-1.9 2.35V19h-3.2z"
        fill="var(--primary-foreground)"
      />
    </svg>
  );
}
