"use client";

import dynamic from "next/dynamic";
import { startTransition, useEffect, useRef, useState, type ReactNode } from "react";

import { startStoryDriver, type StoryThreshold } from "@/components/story/story-driver";
import type { StoryCopy } from "@/components/story/story-layers";
import { ATTR_STORY_PENDING } from "@/lib/motion/policy";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

// Story-only chunk: mid/static never download the stage layers.
const StoryLayers = dynamic(() => import("@/components/story/story-layers"), { ssr: false });

/**
 * Segment and progress at which the Hero counts as decomposed (T1 starts, story.css): its controls leave the tab order
 * before they fade, ambient sleeps.
 */
export const HERO_DORMANT = { seg: "hero", at: 0.45 } as const;
export const HERO_GONE = { seg: "hero", at: 0.92 } as const;

/**
 * Scene windows of the stage layers (story.css: their opacity is exactly 0 outside). A layer out of its window leaves
 * rendering: a subtree out of rendering is not restyled by the per-frame progress writes (measured: style recalc of
 * invisible layers, not paint or raster, was most of the stage's per-frame cost). Attribute on the stage = "past `at`".
 */
const SCENES = [
  { attr: "data-scene-layers", seg: "hero", at: 0.45 }, // k1 starts: nodes and spine appear
  { attr: "data-scene-bars", seg: "career-head", at: 0.5 }, // k2b starts: the first bars grow
  { attr: "data-scene-t2", seg: "career-head", at: 0.7 }, // k2 done: the pillar names are gone
  { attr: "data-scene-atlas", seg: "atlas-case", at: 1e-4 }, // k3 starts (first value written above 0)
  { attr: "data-scene-t3", seg: "atlas-case", at: 0.16 }, // k3 done: years and bar names are gone
  { attr: "data-scene-matrix", seg: "capabilities-head", at: 1e-4 }, // k4 starts
  { attr: "data-scene-t4", seg: "capabilities-head", at: 0.8 }, // k4 done: Atlas, strip and spine are gone
  { attr: "data-scene-devbox", seg: "devbox-head", at: 1e-4 }, // k5 starts
  { attr: "data-scene-t5", seg: "devbox-head", at: 0.8 }, // k5 done: the matrix is gone but for the DevBox column
  { attr: "data-scene-t6", seg: "interlude", at: 0.3 }, // k6 done: the DevBox is a point
  { attr: "data-scene-clawdex", seg: "clawdex-problem", at: 1e-4 }, // the ClawDex figure starts drawing
  { attr: "data-scene-end", seg: "labs", at: 0.8 }, // k8 done: the ClawDex has undrawn, the stage is empty
] as const;

/**
 * The story rig (blueprint §4). Story tier: absolute over the whole track, holding the sticky stage. Other tiers: an
 * ordinary block in the Hero row (the instrument sits where it always did). The driver runs only in the story tier.
 */
export function StoryStage({ copy, children }: { copy: StoryCopy; children: ReactNode }) {
  const rigRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { tier } = useMotionPolicy();
  // The layers mount in a transition: React renders them in slices instead of one long task right after hydration
  // (measured on load, CPU 4×). A reload or deep link in the middle of the track mounts them at once: the stage must
  // not show a frame without them. Out of the story tier they unmount at once (render condition below).
  const [layers, setLayers] = useState(() => typeof window !== "undefined" && (window.scrollY > 0 || window.location.hash !== ""));
  useEffect(() => {
    if (tier === "story") startTransition(() => setLayers(true));
  }, [tier]);

  useEffect(() => {
    const rig = rigRef.current;
    const stage = stageRef.current;
    const track = rig?.closest<HTMLElement>(".story-track");
    if (tier !== "story" || !stage || !track) {
      document.documentElement.removeAttribute(ATTR_STORY_PENDING);
      return;
    }
    const hero = stage.querySelector<HTMLElement>("[data-stage]");
    const controls = [...stage.querySelectorAll<HTMLElement>(".instrument-pillars, .motion-toggle")];
    const thresholds: StoryThreshold[] = [
      {
        ...HERO_DORMANT,
        apply: (past) => {
          hero?.toggleAttribute("data-dormant", past);
          controls.forEach((el) => (el.inert = past));
        },
      },
      {
        // T1 done: the instrument is fully decomposed. Out of rendering, it stops restyling on every progress write
        // (measured: most of the per-frame cost). Its intro never replays when it comes back.
        ...HERO_GONE,
        apply: (past) => {
          hero?.toggleAttribute("data-gone", past);
          if (past) hero?.setAttribute("data-intro-done", "");
        },
      },
      ...SCENES.map(({ attr, seg, at }) => ({ seg, at, apply: (past: boolean) => stage.toggleAttribute(attr, past) })),
    ];
    return startStoryDriver({ track, stage, thresholds });
  }, [tier]);

  return (
    <div ref={rigRef} className="story-rig">
      <div ref={stageRef} className="story-stage" data-story-stage="">
        <div className="story-frame">
          <div className="story-canvas">
            {children}
            {tier === "story" && layers ? <StoryLayers copy={copy} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
