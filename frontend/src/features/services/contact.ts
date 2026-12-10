/**
 * How we reach someone: an email, or a phone number (usually WhatsApp) with 8 to 15 digits.
 * The same check as the API (backend/src/modules/free-services/dto/contact.ts).
 */
const EMAIL = String.raw`[^\s@]+@[^\s@]+\.[^\s@]+`;
const PHONE = String.raw`(?=(?:\D*\d){8,15}\D*$)\+?[\d\s-]+`;
export const CONTACT_PATTERN = new RegExp(`^(?:${EMAIL}|${PHONE})$`);

export const isContact = (value: string) => CONTACT_PATTERN.test(value.trim());
