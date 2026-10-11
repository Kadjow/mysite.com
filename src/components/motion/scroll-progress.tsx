"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const DESKTOP = "(min-width: 1024px)";

// framer-motion lives only in the driver, fetched when a scrubbed diagram first comes near the viewport:
// nothing here evaluates framer (or reads layout) during page load.
const ScrollDriver = dynamic(() => import("@/components/motion/scroll-driver").then((m) => m.ScrollDriver), { ssr: false });

/**
 * Desktop + full motion + near the viewport ⇒ `--p` on the wrapper follows the scroll (driver, framer hooks).
 * Anything else leaves `--p` to CSS: a transition on entry (mobile/tablet) or the final state (reduced, no JS).
 */
export function ScrollProgress({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { reduced } = useMotionPolicy();
  const [desktop, setDesktop] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Which end the diagram left the band through: above the viewport = scrolled past = final; below = not reached.
  const exitedAbove = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]; // the latest state wins if several were queued
        setNear(entry.isIntersecting);
        if (entry.isIntersecting) return;
        exitedAbove.current = entry.boundingClientRect.top < 0;
        // Settle at once, so a fast scroll never strands it half drawn (also covers a diagram that starts
        // outside the band, where `near` never changes).
        if (el.hasAttribute("data-scrub")) el.style.setProperty("--p", exitedAbove.current ? "1" : "0");
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrubbing = desktop && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Leaving scrub mode (resize below 1024px, reduced motion turned on): drop the value, CSS goes back to final.
    if (!scrubbing) {
      el.style.removeProperty("--p");
      return;
    }
    // Leaving the band: settle again in the commit that unmounts the driver. A driver that mounted late could
    // write its first, not yet measured value (0) after the observer's settle; nothing can write after this.
    if (!near) el.style.setProperty("--p", exitedAbove.current ? "1" : "0");
  }, [near, scrubbing]);

  return (
    <div ref={ref} className="diagram-scrub" data-scrub={scrubbing ? "" : undefined}>
      {scrubbing && near ? <ScrollDriver target={ref} /> : null}
      {children}
    </div>
  );
}
