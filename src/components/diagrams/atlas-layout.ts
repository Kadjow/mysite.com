import type { Point } from "./diagram-utils";

// Atlas diagram geometry, shared by the inline figure (mid/static tiers) and the story stage (T3).
// Type-only import: node --test loads this module without module resolution.

export type AtlasLayout = {
  w: number;
  h: number;
  base: Point;
  baseLabel: Point;
  fork: Point;
  clients: Point[];
  clientsLabel: Point;
  apps: Point;
  appsLabel: Point;
  stores: [Point, Point];
  storeLabels: [Point, Point];
  rail: [Point, Point, Point];
  railLabels: [Point, Point, Point];
  tools: Point;
};

export const HORIZONTAL: AtlasLayout = {
  w: 640,
  h: 262,
  base: { x: 40, y: 48 },
  baseLabel: { x: 28, y: 74 },
  fork: { x: 150, y: 48 },
  clients: [{ x: 300, y: 22 }, { x: 300, y: 48 }, { x: 300, y: 74 }],
  clientsLabel: { x: 322, y: 48 },
  apps: { x: 40, y: 150 },
  appsLabel: { x: 28, y: 122 },
  stores: [{ x: 300, y: 124 }, { x: 300, y: 176 }],
  storeLabels: [{ x: 322, y: 124 }, { x: 322, y: 176 }],
  rail: [{ x: 40, y: 230 }, { x: 320, y: 230 }, { x: 600, y: 230 }],
  railLabels: [{ x: 28, y: 208 }, { x: 320, y: 208 }, { x: 612, y: 208 }],
  tools: { x: 320, y: 252 },
};

export const VERTICAL: AtlasLayout = {
  w: 250,
  h: 640,
  base: { x: 125, y: 28 },
  baseLabel: { x: 143, y: 28 },
  fork: { x: 125, y: 96 },
  clients: [{ x: 50, y: 176 }, { x: 125, y: 176 }, { x: 200, y: 176 }],
  clientsLabel: { x: 125, y: 204 },
  apps: { x: 125, y: 288 },
  appsLabel: { x: 125, y: 260 },
  stores: [{ x: 60, y: 372 }, { x: 190, y: 372 }],
  storeLabels: [{ x: 60, y: 396 }, { x: 190, y: 396 }],
  rail: [{ x: 40, y: 470 }, { x: 40, y: 530 }, { x: 40, y: 590 }],
  railLabels: [{ x: 58, y: 470 }, { x: 58, y: 530 }, { x: 58, y: 590 }],
  tools: { x: 58, y: 622 },
};
