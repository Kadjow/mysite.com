"use client";

import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";

// Input adapters of the Hero instrument (spec §6.10): framer-motion hooks only, each writing at most three
// CSS vars on the stage. Loaded on demand by InstrumentStage, so framer is never evaluated during page load.

type StageRef = RefObject<HTMLDivElement | null>;

const WIDE = "(min-width: 768px)";
const RESPOND = { stiffness: 170, damping: 26 };

const writeVar = (el: HTMLElement | null, name: string, value: number) => el?.style.setProperty(name, value.toFixed(4));

/** Scroll exit: --exit (linear) and --exit-rotate (lightly smoothed). */
export function ExitDriver({ stage }: { stage: StageRef }) {
  // Resolved at mount (the stage already exists): useScroll reads the target in its own layout effect.
  const section = useRef<HTMLElement | null>(stage.current?.closest("section") ?? null);
  const wide = useRef(true);
  // md+: relative to the hero section (text and instrument sit side by side).
  // <768px: text comes first and the instrument below, so the section's progress would already be
  // ~0.5 when the instrument arrives; there the stage itself is the target.
  const { scrollYProgress: sectionProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const { scrollYProgress: stageProgress } = useScroll({ target: stage, offset: ["start start", "end start"] });
  const exit = useMotionValue(0);
  const smoothExit = useSpring(exit, { stiffness: 200, damping: 40, restDelta: 0.001 });
  useMotionValueEvent(sectionProgress, "change", (v) => {
    if (wide.current) exit.set(v);
  });
  useMotionValueEvent(stageProgress, "change", (v) => {
    if (!wide.current) exit.set(v);
  });
  useMotionValueEvent(exit, "change", (v) => writeVar(stage.current, "--exit", v));
  useMotionValueEvent(smoothExit, "change", (v) => writeVar(stage.current, "--exit-rotate", v));

  useEffect(() => {
    const el = stage.current;
    const mq = window.matchMedia(WIDE);
    const sync = () => {
      wide.current = mq.matches;
      exit.set((mq.matches ? sectionProgress : stageProgress).get());
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      el?.style.removeProperty("--exit");
      el?.style.removeProperty("--exit-rotate");
    };
  }, [exit, sectionProgress, stageProgress, stage]);

  return null;
}

/** Pointer parallax: --px/--py in -1..1, spring `respond`; back to center when the pointer leaves. */
export function PointerDriver({ stage }: { stage: StageRef }) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, RESPOND);
  const sy = useSpring(py, RESPOND);
  useMotionValueEvent(sx, "change", (v) => writeVar(stage.current, "--px", v));
  useMotionValueEvent(sy, "change", (v) => writeVar(stage.current, "--py", v));

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let rect = el.getBoundingClientRect();
    const enter = () => {
      rect = el.getBoundingClientRect();
    };
    const move = (event: PointerEvent) => {
      px.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
      py.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const leave = () => {
      px.set(0);
      py.set(0);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      // Reduced motion turned on (or unmount): zero without spring.
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
  }, [stage, px, py]);

  return null;
}
