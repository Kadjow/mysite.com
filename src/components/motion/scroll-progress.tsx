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

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrubbing = desktop && !reduced;

  // Leaving scrub mode (resize below 1024px, reduced motion turned on): drop the value, CSS goes back to final.
  useEffect(() => {
    if (!scrubbing) ref.current?.style.removeProperty("--p");
  }, [scrubbing]);

  return (
    <div ref={ref} className="diagram-scrub" data-scrub={scrubbing ? "" : undefined}>
      {scrubbing && near ? <ScrollDriver target={ref} /> : null}
      {children}
    </div>
  );
}
