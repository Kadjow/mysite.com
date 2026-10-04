"use client";

import { useEffect } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

/**
 * Per-element fail-safe: only elements this observer registers ever become "pending" (hidden by CSS).
 * Anything it never sees — no JS, failed bundle, nodes added by a later RSC render — stays visible.
 */
export function RevealObserver() {
  useMotionPolicy(); // starts the policy store so live reduced-motion changes reach <html>

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    // Deep link: if hydration beat the browser's own fragment jump, land first (instant: smooth is
    // still off), so the target is measured in the viewport and revealed as "instant".
    let target: HTMLElement | null = null;
    try {
      target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    } catch {
      // Malformed fragment: nothing to land on.
    }
    if (target && window.scrollY === 0 && target.getBoundingClientRect().top > 0) target.scrollIntoView();

    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal=""]')) {
      if (isInViewport(el)) {
        el.dataset.reveal = "instant";
        continue;
      }
      el.dataset.reveal = "pending";
      const stop = observeOnce(el, () => {
        el.dataset.reveal = "in";
      });
      cleanups.push(() => {
        stop();
        if (el.dataset.reveal === "pending") el.dataset.reveal = "";
      });
    }

    // Enables smooth anchor scrolling (motion.css) only after the reveal pass,
    // so a deep link's initial jump is instant and its target is "instant", not faded in.
    document.documentElement.setAttribute("data-hydrated", "");

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
