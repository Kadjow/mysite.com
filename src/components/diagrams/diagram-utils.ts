import type { CSSProperties } from "react";

export type Point = { x: number; y: number };

/** A stage of a diagram: `--s` goes 0 → 1 while `--p` crosses [from, to]. Outside the range it is clamped. */
export const stage = (from: number, to: number) =>
  ({ "--s": `clamp(0, (var(--p) - ${+from.toFixed(3)}) / ${+(to - from).toFixed(3)}, 1)` }) as CSSProperties;

/** Position of an HTML overlay label, as a percentage of the diagram's viewBox. */
export const at = (p: Point, w: number, h: number) => ({ left: `${(p.x / w) * 100}%`, top: `${(p.y / h) * 100}%` });

/** Straight segment, in viewBox units. */
export const line = (a: Point, b: Point) => `M ${a.x} ${a.y} L ${b.x} ${b.y}`;

/** S-curve leaving `a` along the flow axis and arriving at `b` along it. */
export const curve = (a: Point, b: Point, vertical: boolean) => {
  const m = vertical ? (a.y + b.y) / 2 : (a.x + b.x) / 2;
  return vertical
    ? `M ${a.x} ${a.y} C ${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`
    : `M ${a.x} ${a.y} C ${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
};
