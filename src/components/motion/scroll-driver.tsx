"use client";

import { useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, type RefObject } from "react";

// Input adapter of scrubbed diagrams (spec 6.10): framer-motion hooks only, writing one CSS var (--p, 0..1)
// on the diagram wrapper. Loaded on demand by ScrollProgress.
const write = (el: HTMLElement | null, value: number) => el?.style.setProperty("--p", value.toFixed(4));

export function ScrollDriver({ target }: { target: RefObject<HTMLDivElement | null> }) {
  // 0 when the diagram top reaches 85% of the viewport, 1 when its center reaches 45%: it plays while it
  // crosses the middle of the screen, reversible, no pin.
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.85", "center 0.45"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => write(target.current, v));
  useEffect(() => {
    write(target.current, scrollYProgress.get());
    // The last value stays when the diagram leaves the viewport (scrolled past = final); ScrollProgress
    // removes it only when scrubbing stops.
  }, [scrollYProgress, target]);
  return null;
}
