"use client";

import { useEffect } from "react";

import { profile } from "@/data/profile";
import { track, type TrackEvent } from "@/lib/analytics";

/**
 * Um único ouvinte de cliques para o site todo:
 * - links com data-track="evento" (e data-track-label) viram esse evento;
 * - WhatsApp, e-mail, currículo, cases e links externos são reconhecidos pelo endereço.
 */
export function ClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>("a, button");
      if (!el) return;

      const named = el.dataset.track as TrackEvent | undefined;
      if (named) {
        track(named, { label: el.dataset.trackLabel ?? el.textContent?.trim().slice(0, 60) ?? "" });
        return;
      }

      if (!(el instanceof HTMLAnchorElement) || el.dataset.tracked === "manual") return;
      const href = el.getAttribute("href") ?? "";
      if (href.startsWith("mailto:")) track("contact_click", { channel: "email" });
      else if (href.includes("wa.me")) track("contact_click", { channel: "whatsapp" });
      else if (href.endsWith(profile.resumeUrl) || href.endsWith(profile.resumeUrlEn)) track("resume_download");
      else if (href.startsWith("/projetos/")) track("case_open", { slug: href.split("/")[2]?.split("#")[0] ?? "" });
      else if (/^https?:\/\//.test(href) && !href.includes(window.location.host)) {
        track("outbound_click", { url: href, label: el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 60) ?? "" });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
