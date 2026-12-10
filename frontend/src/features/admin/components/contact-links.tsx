"use client";

import { Copy, Mail, MessageCircle, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { directLink, isEmail, whatsappLink, whatsappNumber } from "../contact";

const PILL =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-background px-3 text-sm transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none";

interface Props {
  contact: string;
  /** A message ready to send: it fills the WhatsApp chat, and "copy message" copies it. */
  message?: string;
  className?: string;
}

/** A contact with ways to reach it: WhatsApp, call or email, and copy. Only the admin page shows contacts. */
export function ContactLinks({ contact, message, className }: Props) {
  const t = useTranslations("Admin.contact");
  const wa = whatsappNumber(contact);

  async function copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(done);
    } catch {
      toast.error(t("copyError"));
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <p dir="ltr" className="text-end font-mono text-sm select-all">
        {contact}
      </p>
      <div className="flex flex-wrap gap-2">
        {wa && (
          <a href={whatsappLink(wa, message)} target="_blank" rel="noreferrer" className={PILL}>
            <MessageCircle className="size-4 text-better" aria-hidden />
            {message ? t("whatsappMessage") : t("whatsapp")}
          </a>
        )}
        <a href={directLink(contact)} className={PILL}>
          {isEmail(contact) ? <Mail className="size-4" aria-hidden /> : <Phone className="size-4" aria-hidden />}
          {isEmail(contact) ? t("email") : t("call")}
        </a>
        <button type="button" onClick={() => copy(contact, t("copied"))} className={PILL}>
          <Copy className="size-4" aria-hidden />
          {t("copy")}
        </button>
        {message && (
          <button type="button" onClick={() => copy(message, t("messageCopied"))} className={PILL}>
            <Copy className="size-4" aria-hidden />
            {t("copyMessage")}
          </button>
        )}
      </div>
    </div>
  );
}
