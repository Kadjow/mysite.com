"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { startStoryDriver, type StoryThreshold } from "@/components/story/story-driver";
import { ATTR_STORY_PENDING } from "@/lib/motion/policy";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

/** Segment and progress at which the Hero counts as decomposed: its controls leave the tab order, ambient sleeps. */
export const HERO_DORMANT = { seg: "proofs", at: 0.5 } as const;

/**
 * The story rig (blueprint §4). Story tier: absolute over the whole track, holding the sticky stage. Other tiers: an
 * ordinary block in the Hero row (the instrument sits where it always did). The driver runs only in the story tier.
 */
export function StoryStage({ children }: { children: ReactNode }) {
  const rigRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { tier } = useMotionPolicy();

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
    ];
    return startStoryDriver({ track, stage, thresholds });
  }, [tier]);

  return (
    <div ref={rigRef} className="story-rig">
      <div ref={stageRef} className="story-stage" data-story-stage="">
        <div className="story-frame">
          <div className="story-canvas">{children}</div>
        </div>
      </div>
    </div>
  );
}
