"use client";

import type { SiteContent } from "@/i18n";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

type MotionToggleProps = {
  copy: SiteContent["hero"]["instrument"]["motion"];
};

/**
 * Real control for WCAG 2.2.2. Visible state words come from CSS (html[data-ambient]) so they never flash;
 * the programmatic state is aria-pressed. The accessible name contains the visible label ("Motion").
 * Clicking marks the stage as "touched": from then on turning ambient OFF freezes the current frame
 * instead of showing the parked static state (which is what a page that LOADS with ambient OFF shows).
 */
export function MotionToggle({ copy }: MotionToggleProps) {
  const { ambient, setAmbient } = useMotionPolicy();
  const pressed = ambient === "on";

  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={pressed}
      onClick={(event) => {
        event.currentTarget.closest("[data-stage]")?.setAttribute("data-ambient-touched", "");
        setAmbient(pressed ? "off" : "on");
      }}
    >
      <span className="motion-toggle__dot" aria-hidden="true" />
      <span>{copy.name}</span>
      <span className="sr-only"> — {copy.description}</span>
      <span className="motion-toggle__state" data-state="on" aria-hidden="true">
        {copy.on}
      </span>
      <span className="motion-toggle__state" data-state="off" aria-hidden="true">
        {copy.off}
      </span>
    </button>
  );
}
