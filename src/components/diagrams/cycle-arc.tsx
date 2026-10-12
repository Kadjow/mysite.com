import type { CSSProperties } from "react";

import { arcPath, closurePath, GEOMETRY, PHASES } from "@/components/hero/instrument-geometry";
import type { SiteContent } from "@/i18n";

/**
 * The only direct echo of the dial: the evolve → idea closure ("the cycle does not end at the deploy"), and the four
 * phase names in mono. No dial, no graduation. The viewBox crops the top of the Hero's geometry, where that arrow
 * lives. Story tier: drawn by the scroll (view timeline, story.css); mid: one-shot; static: final.
 * Decorative (aria-hidden): the CTA text carries the meaning.
 */
export function CycleArc({ phases }: { phases: SiteContent["hero"]["instrument"]["phases"] }) {
  return (
    <div className="cycle-arc-wrap" aria-hidden="true">
      <svg className="cycle-arc" viewBox="60 44 220 106" data-reveal="">
        <path d={arcPath(GEOMETRY.radius.phase, 290, 358)} pathLength={1} />
        <path d={closurePath()} pathLength={1} />
      </svg>
      <ol className="cycle-arc__phases">
        {PHASES.map((phase, i) => (
          <li key={phase.id} style={{ "--i": i } as CSSProperties}>
            {phases[phase.id]}
          </li>
        ))}
      </ol>
    </div>
  );
}
