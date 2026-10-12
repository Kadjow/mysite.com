import type { Point } from "./diagram-utils";

// DevBox diagram geometry, shared by the inline figure (mid/static tiers) and the story stage (T5).
// Type-only import: node --test loads this module without module resolution.

export type DevboxLayout = {
  w: number;
  h: number;
  main: Point[]; // positions of the main nodes (first N of MAIN)
  aux: Point[];
  boundary: [Point, Point];
  boundaryLabel: Point;
  vertical: boolean;
};

/** Main flow, in the order described in `built`; every other command hangs off it as a muted secondary branch. */
export const MAIN = ["inspect", "plan", "init", "up"];

export const HORIZONTAL: DevboxLayout = {
  w: 640,
  h: 200,
  main: [{ x: 60, y: 70 }, { x: 190, y: 70 }, { x: 320, y: 70 }, { x: 450, y: 70 }],
  aux: [{ x: 60, y: 150 }, { x: 190, y: 150 }, { x: 320, y: 150 }, { x: 450, y: 150 }],
  boundary: [{ x: 540, y: 16 }, { x: 540, y: 184 }],
  boundaryLabel: { x: 552, y: 24 },
  vertical: false,
};

export const VERTICAL: DevboxLayout = {
  w: 250,
  h: 340,
  main: [{ x: 40, y: 30 }, { x: 40, y: 100 }, { x: 40, y: 170 }, { x: 40, y: 240 }],
  aux: [{ x: 160, y: 30 }, { x: 160, y: 100 }, { x: 160, y: 170 }, { x: 160, y: 240 }],
  boundary: [{ x: 10, y: 296 }, { x: 240, y: 296 }],
  boundaryLabel: { x: 10, y: 316 },
  vertical: true,
};
