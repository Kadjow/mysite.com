"use client";

import { useEffect, useState } from "react";

import { analytics } from "@/data/analytics";
import type { SiteContent } from "@/i18n";

export const OPEN_CONSENT_EVENT = "dag:open-consent";

type Gtag = (...args: unknown[]) => void;

function updateConsent(granted: boolean) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
}

/** Aviso de cookies de análise (LGPD). Só aparece com o GTM configurado e sem escolha salva. */
export function ConsentBanner({ consent }: { consent: SiteContent["ui"]["consent"] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analytics.gtmId) return undefined;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!localStorage.getItem(analytics.consentKey)) setOpen(true);
    } catch {
      setOpen(true);
    }
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  const choose = (granted: boolean) => {
    try {
      localStorage.setItem(analytics.consentKey, granted ? "granted" : "denied");
    } catch {
      // Sem armazenamento: a escolha vale só para esta visita.
    }
    updateConsent(granted);
    setOpen(false);
  };

  if (!open) return null;

  return (
    <section
      role="region"
      aria-label={consent.label}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-[720px] flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-line bg-surf/95 px-5 py-4 shadow-2xl backdrop-blur sm:inset-x-6 sm:bottom-6"
    >
      <p className="min-w-0 flex-[1_1_320px] text-[14px] text-fg2">{consent.text}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => choose(false)}
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-[14px] font-medium text-fg transition-colors hover:border-fg3"
        >
          {consent.decline}
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="inline-flex min-h-11 items-center rounded-lg bg-ac px-4 text-[14px] font-medium text-onac transition-opacity hover:opacity-90"
        >
          {consent.accept}
        </button>
      </div>
    </section>
  );
}

/** Link do rodapé para rever a escolha. */
export function ConsentManageButton({ label }: { label: string }) {
  if (!analytics.gtmId) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="min-h-11 font-mono text-[13px] text-fg3 underline-offset-4 hover:text-fg hover:underline"
    >
      {label}
    </button>
  );
}
