import { arcPath, closurePath, GEOMETRY } from "@/components/hero/instrument-geometry";

/**
 * The only direct echo of the dial: the evolve → idea closure ("the cycle does not end at the deploy").
 * No dial, no graduation. The viewBox crops the top of the Hero's geometry, where that arrow lives.
 * Decorative (aria-hidden): the CTA text carries the meaning.
 */
export function CycleArc() {
  return (
    <svg className="cycle-arc" viewBox="60 44 220 106" aria-hidden="true" data-reveal="">
      <path d={arcPath(GEOMETRY.radius.phase, 290, 358)} pathLength={1} />
      <path d={closurePath()} pathLength={1} />
    </svg>
  );
}
