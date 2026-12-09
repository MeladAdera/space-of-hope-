import { useId } from "react";

/** The Instagram logo in its own colours. Decorative: the button text says the name. */
export function InstagramIcon({ className }: { className?: string }) {
  const gradient = useId();
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <radialGradient id={gradient} cx="0.3" cy="1.07" r="1.3">
          <stop offset="0" stopColor="#fdd56e" />
          <stop offset="0.1" stopColor="#fdd56e" />
          <stop offset="0.5" stopColor="#ff4f4f" />
          <stop offset="1" stopColor="#c837ab" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="6.5" fill={`url(#${gradient})`} />
      <rect x="4.5" y="4.5" width="15" height="15" rx="4.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.6" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
    </svg>
  );
}

/** The LinkedIn logo in its own blue. Decorative: the button text says the name. */
export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="4" fill="#0a66c2" />
      <circle cx="6.9" cy="6.9" r="1.8" fill="#fff" />
      <rect x="5.3" y="9.6" width="3.2" height="9.4" fill="#fff" />
      <path
        d="M10.8 9.6h3.05v1.3c.45-.8 1.5-1.55 3.05-1.55 3.2 0 3.8 2.1 3.8 4.85V19h-3.2v-4.2c0-1.1-.1-2.4-1.6-2.4-1.55 0-1.9 1.15-1.9 2.35V19h-3.2z"
        fill="#fff"
      />
    </svg>
  );
}
