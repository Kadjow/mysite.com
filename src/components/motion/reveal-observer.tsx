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

    // Read every position first, then write: interleaving a layout read with a data-reveal write forced a full
    // style + layout pass per element (30+ elements: ~400 ms @4x CPU, the main source of TBT after E3).
    const candidates = [...document.querySelectorAll<HTMLElement>('[data-reveal=""]')];
    const visible = candidates.map((el) => isInViewport(el));
    candidates.forEach((el, index) => {
      if (visible[index]) {
        el.dataset.reveal = "instant";
        return;
      }
      el.dataset.reveal = "pending";
      const stop = observeOnce(el, () => {
        el.dataset.reveal = "in";
      });
      cleanups.push(() => {
        stop();
        if (el.dataset.reveal === "pending") el.dataset.reveal = "";
      });
    });

    // Enables smooth anchor scrolling (motion.css) only after the reveal pass,
    // so a deep link's initial jump is instant and its target is "instant", not faded in.
    document.documentElement.setAttribute("data-hydrated", "");

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
