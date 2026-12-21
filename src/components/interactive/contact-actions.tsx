"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, MessageCircle } from "lucide-react";

import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";
import { track } from "@/lib/analytics";

/** Contato direto: o e-mail em destaque (um clique copia) e o WhatsApp ao lado. */
export function ContactActions({ contact }: { contact: SiteContent["contact"] }) {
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
    <div>
      <p className="mb-2 font-mono text-[12px] text-fg3">{contact.emailLabel}</p>
      <button
        type="button"
        onClick={copy}
        className="group flex max-w-full items-center gap-3 text-left"
        aria-describedby="contact-copy-hint"
      >
        <span className="min-w-0 whitespace-nowrap font-display text-[clamp(19px,5.6vw,44px)] font-semibold tracking-[-0.03em] text-fg underline decoration-line decoration-2 underline-offset-[10px] transition-colors group-hover:decoration-ac">
          {links.emailLabel}
        </span>
        <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg border border-line text-fg2 transition-colors group-hover:border-ac group-hover:text-ac min-[360px]:flex">
          {copied ? <Check className="size-4 text-ac" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        </span>
      </button>
      <p id="contact-copy-hint" aria-live="polite" className="mt-3 font-mono text-[12px] text-fg3">
        {copied ? <span className="text-ac">{contact.copied}</span> : contact.copy}
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={links.whatsapp}
          target="_blank"
          rel="noopener"
          data-tracked="manual"
          onClick={() => track("contact_click", { channel: "whatsapp" })}
          className="group inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-ac px-[22px] text-[15px] font-medium text-onac transition-opacity hover:opacity-90"
        >
          <MessageCircle className="size-[18px]" aria-hidden="true" />
          {contact.whatsapp}
        </a>
        <a
          href={links.email}
          data-tracked="manual"
          onClick={() => track("contact_click", { channel: "email" })}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line px-[22px] text-[15px] font-medium text-fg transition-colors hover:border-fg3"
        >
          {contact.email}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
