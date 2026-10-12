"use client";

import { useMotionValue, useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect, type RefObject } from "react";

// Input adapter of the Hero instrument (spec §6.10): framer-motion hooks only, writing two CSS vars on the stage.
// Loaded on demand by InstrumentStage, so framer is never evaluated during page load.

type StageRef = RefObject<HTMLDivElement | null>;

const RESPOND = { stiffness: 170, damping: 26 };

const writeVar = (el: HTMLElement | null, name: string, value: number) => el?.style.setProperty(name, value.toFixed(4));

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
