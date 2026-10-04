"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const WIDE = "(min-width: 768px)";

// framer-motion lives only in these adapters, fetched on the first scroll / first pointer entry:
// at rest --exit/--px/--py are 0, which is the CSS default (Gate Hero: TBT regression at load).
const ExitDriver = dynamic(() => import("@/components/hero/instrument-adapters").then((m) => m.ExitDriver), { ssr: false });
const PointerDriver = dynamic(() => import("@/components/hero/instrument-adapters").then((m) => m.PointerDriver), { ssr: false });

export function InstrumentStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { reduced } = useMotionPolicy();
  const [scrolled, setScrolled] = useState(false);
  const [pointed, setPointed] = useState(false);

  useEffect(() => {
    // Anchor jumps and restored positions also fire "scroll"; no layout read here (scrollY would force one).
    const arm = () => setScrolled(true);
    window.addEventListener("scroll", arm, { once: true, passive: true });
    return () => window.removeEventListener("scroll", arm);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches) return;
    const arm = () => setPointed(true);
    el.addEventListener("pointerenter", arm, { once: true });
    return () => el.removeEventListener("pointerenter", arm);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    // Mobile intro plays on entry; desktop/tablet intro already ran from CSS at first paint.
    // One observer, no layout reads: its first report says whether the stage starts on screen
    // (then the intro is skipped: final state) or below the fold (data-intro="pending": CSS declares
    // the intro paused at its first frame); the first later entry flips it to "play".
    const mobileIntro =
      document.documentElement.getAttribute("data-motion") === "full" && !window.matchMedia(WIDE).matches;
    let first = true;
    const io = new IntersectionObserver(([entry]) => {
      // Ambient pauses off-screen.
      if (entry.isIntersecting) delete el.dataset.offscreen;
      else el.dataset.offscreen = "";
      if (!mobileIntro) return;
      if (first) {
        first = false;
        if (!entry.isIntersecting) el.dataset.intro = "pending";
      } else if (entry.isIntersecting && el.dataset.intro === "pending") {
        el.dataset.intro = "play";
      }
    });
    io.observe(el);

    return () => {
      io.disconnect();
      // Never leave the instrument held at its first frame.
      if (el.dataset.intro === "pending") delete el.dataset.intro;
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="instrument-stage"
      data-stage=""
      data-bleed=""
    >
      {scrolled && !reduced ? <ExitDriver stage={stageRef} /> : null}
      {pointed && !reduced ? <PointerDriver stage={stageRef} /> : null}
      {children}
    </div>
  );
}
