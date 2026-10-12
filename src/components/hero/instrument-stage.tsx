"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

// framer-motion lives only in this adapter, fetched on the first pointer entry: at rest --px/--py are 0, which is
// the CSS default (Gate Hero: TBT regression at load).
const PointerDriver = dynamic(() => import("@/components/hero/instrument-adapters").then((m) => m.PointerDriver), { ssr: false });

/**
 * Intro and ambient are pure CSS gated by the tier (instrument.css). Here: pointer parallax (story tier only) and the
 * offscreen flag that pauses the ambient loops. Scroll-linked motion of the instrument belongs to the story stage.
 */
export function InstrumentStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { tier } = useMotionPolicy();
  const [pointed, setPointed] = useState(false);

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
    // Ambient pauses off-screen. No layout reads: the observer reports it.
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete el.dataset.offscreen;
      else el.dataset.offscreen = "";
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={stageRef} className="instrument-stage" data-stage="" data-bleed="">
      {pointed && tier === "story" ? <PointerDriver stage={stageRef} /> : null}
      {children}
    </div>
  );
}
