import { Transform } from 'class-transformer';

/** Trims text fields before they are checked. */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

const EMAIL = String.raw`[^\s@]+@[^\s@]+\.[^\s@]+`;
/** A phone number: an optional +, then digits, spaces or dashes, with 8 to 15 digits in all. */
const PHONE = String.raw`(?=(?:\D*\d){8,15}\D*$)\+?[\d\s-]+`;

/** How we reach someone: an email, or a phone number (usually WhatsApp). */
export const CONTACT_PATTERN = new RegExp(`^(?:${EMAIL}|${PHONE})$`);
