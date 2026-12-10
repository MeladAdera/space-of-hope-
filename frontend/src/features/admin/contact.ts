/**
 * Links for a contact (a phone number or an email), for the admin page.
 *
 * WhatsApp needs the number in international form (no + and no 00). We can read it when the number starts
 * with + or 00. A local Syrian mobile number (09…, 10 digits) is read as +963 9…. Any other number gets no
 * WhatsApp link, only "call" and "copy".
 */
export function whatsappNumber(contact: string): string | null {
  if (contact.includes("@")) return null;
  const digits = contact.replace(/\D/g, "");
  if (contact.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  if (/^09\d{8}$/.test(digits)) return `963${digits.slice(1)}`;
  return null;
}

/** A WhatsApp chat link, with a message ready to send when one is given. */
export function whatsappLink(number: string, message?: string): string {
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export const isEmail = (contact: string) => contact.includes("@");

/** A tel: or mailto: link. */
export function directLink(contact: string, subject?: string): string {
  if (isEmail(contact)) return `mailto:${contact}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
  return `tel:${contact.replace(/[^\d+]/g, "")}`;
}
