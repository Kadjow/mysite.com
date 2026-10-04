"use client";

import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const WIDE = "(min-width: 768px)";
const RESPOND = { stiffness: 170, damping: 26 };
// Must match the @keyframes names of the intro in src/styles/instrument.css.
const INTRO_ANIMATIONS = new Set([
  "instrument-fade",
  "instrument-draw",
  "instrument-settle",
  "instrument-photo-in",
  "instrument-playhead-once",
]);

export function InstrumentStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const wideRef = useRef(true);
  const { reduced } = useMotionPolicy();

  // Exit progress. md+: relative to the hero section (text and instrument sit side by side).
  // <768px: text comes first and the instrument below, so the section's progress would already be
  // ~0.5 when the instrument arrives; there the stage itself is the target.
  const { scrollYProgress: sectionProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const { scrollYProgress: stageProgress } = useScroll({ target: stageRef, offset: ["start start", "end start"] });
  const exit = useMotionValue(0);
  const smoothExit = useSpring(exit, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const write = (name: string, value: number) => stageRef.current?.style.setProperty(name, value.toFixed(4));
  useMotionValueEvent(sectionProgress, "change", (v) => {
    if (wideRef.current) exit.set(v);
  });
  useMotionValueEvent(stageProgress, "change", (v) => {
    if (!wideRef.current) exit.set(v);
  });
  useMotionValueEvent(exit, "change", (v) => write("--exit", v));
  useMotionValueEvent(smoothExit, "change", (v) => write("--exit-rotate", v));

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const sync = () => {
      wideRef.current = mq.matches;
      exit.set((mq.matches ? sectionProgress : stageProgress).get());
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [exit, sectionProgress, stageProgress]);

  // Pointer parallax: -1..1 on each axis, spring-smoothed.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, RESPOND);
  const sy = useSpring(py, RESPOND);
  useMotionValueEvent(sx, "change", (v) => write("--px", v));
  useMotionValueEvent(sy, "change", (v) => write("--py", v));

  useEffect(() => {
    const el = stageRef.current;
    if (!el || reduced || !window.matchMedia(FINE_POINTER).matches) return;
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
      px.jump(0);
      py.jump(0);
      sx.jump(0);
      sy.jump(0);
    };
  }, [reduced, px, py, sx, sy]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    // Mobile intro plays on entry; desktop/tablet intro already ran from CSS at first paint.
    // data-intro turns --intro-on to 1 (real durations); WAAPI rewinds and holds the intro until entry.
    let stopIntro: (() => void) | undefined;
    let intro: Animation[] = [];
    const fullMotion = document.documentElement.getAttribute("data-motion") === "full";
    if (fullMotion && !window.matchMedia(WIDE).matches && !isInViewport(el)) {
      el.dataset.intro = "pending";
      intro = el
        .getAnimations({ subtree: true })
        .filter((a) => a instanceof CSSAnimation && INTRO_ANIMATIONS.has(a.animationName));
      intro.forEach((a) => {
        a.currentTime = 0;
        a.pause();
      });
      stopIntro = observeOnce(el, () => {
        el.dataset.intro = "play";
        intro.forEach((a) => a.play());
      });
    }

    // Ambient pauses off-screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete el.dataset.offscreen;
      else el.dataset.offscreen = "";
    });
    io.observe(el);

    return () => {
      io.disconnect();
      stopIntro?.();
      if (el.dataset.intro === "pending") {
        intro.forEach((a) => a.finish()); // never leave the instrument rewound
        delete el.dataset.intro;
      }
    };
  }, []);

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        sectionRef.current = node?.closest("section") ?? null;
      }}
      className="instrument-stage"
      data-stage=""
      data-bleed=""
    >
      {children}
    </div>
  );
}
