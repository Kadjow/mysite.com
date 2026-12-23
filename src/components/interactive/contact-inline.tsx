"use client";

import { useState } from "react";
import { ArrowRight, CalendarDays, Check, Copy } from "lucide-react";

import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";
import { track } from "@/lib/analytics";

/** WhatsApp como ação principal e o e-mail ao lado: um clique copia. */
export function ContactInline({ contact }: { contact: SiteContent["contact"] }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.emailLabel);
      setCopied(true);
      track("contact_click", { channel: "email_copy" });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = links.email;
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
      <a
        href={links.whatsapp}
        target="_blank"
        rel="noopener"
        data-tracked="manual"
        onClick={() => track("contact_click", { channel: "whatsapp" })}
        className="group inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-ac px-6 text-[15px] font-medium text-onac transition-opacity hover:opacity-90"
      >
        {contact.whatsapp}
        <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </a>
      <a
        href={links.schedule}
        target="_blank"
        rel="noopener"
        data-tracked="manual"
        onClick={() => track("contact_click", { channel: "schedule" })}
        className="inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-line px-5 text-[15px] font-medium text-fg transition-colors hover:border-ac hover:text-ac"
      >
        <CalendarDays className="size-[18px]" aria-hidden="true" />
        {contact.schedule}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={`${contact.copy}: ${links.emailLabel}`}
        className="group inline-flex min-h-12 items-center gap-2 border-b border-line text-[15px] text-fg transition-colors hover:border-ac"
      >
        {links.emailLabel}
        {copied ? (
          <Check className="size-4 text-ac" aria-hidden="true" />
        ) : (
          <Copy className="size-4 text-fg3 transition-colors group-hover:text-ac" aria-hidden="true" />
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? contact.copied : ""}
      </span>
    </div>
  );
}
