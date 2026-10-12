import { HORIZONTAL as ATLAS } from "../diagrams/atlas-layout.ts";
import { GEOMETRY, PILLARS, polar, type PillarId } from "../hero/instrument-geometry.ts";
import { CAREER, monthIndex, type CareerId, type YearMonth } from "../../data/career.ts";
import type { SourceId } from "../../data/evidence.ts";
import { packLanes } from "../../lib/pack-lanes.ts";

/**
 * Story stage geometry (blueprint §4–§5). Every layer draws in the instrument's coordinate system (viewBox 440), so a
 * pillar node and the node that replaces it sit on the same pixel: the swap is invisible and the node seems to travel.
 *
 * A node's path is [Hero, T1 proofs column, T2 timeline, T3 Atlas]; CSS composes the position as
 * P0 + (P1 − P0)·k1 + (P2 − P1)·k2 + (P3 − P2)·k3, with kᵢ the eased progress of each transition (story.css).
 * Relative .ts imports with no runtime alias: node --test loads this module directly.
 */

type Point = { x: number; y: number };

export const CANVAS = GEOMETRY.viewBox;

/** T1: the proof nodes line up in a column on the text side of the stage; the spine links them. */
export const COLUMN = { x: 48, y: [124, 188, 252, 316] } as const;

/** T2: the spine turns into the time axis; bars sit in lanes above it. */
export const TIMELINE = { left: 24, right: 416, axisY: 300, laneY: [214, 250], barH: 14, start: "2022-01" } as const satisfies {
  left: number;
  right: number;
  axisY: number;
  laneY: readonly number[];
  barH: number;
  start: YearMonth;
};

/** T3: the timeline shrinks into a context strip on top while the Atlas bar becomes the trunk of the diagram. */
export const STRIP = { laneY: [30, 40], axisY: 52, scaleY: 0.3 } as const;
export const ATLAS_FRAME = { top: 116, scale: CANVAS / ATLAS.w } as const;
export const atlasPoint = (p: Point): Point => ({ x: p.x * ATLAS_FRAME.scale, y: ATLAS_FRAME.top + p.y * ATLAS_FRAME.scale });
const TRUNK_H = 3;

/** Where each proof comes from (order = proof rail order) and the source that backs it in evidence.ts / career.ts. */
export const PROOF_ORIGINS = [
  { proof: "publishedApps", pillar: "mobile", source: "atlas" },
  { proof: "whiteLabel", pillar: "product", source: "atlas" },
  { proof: "pages", pillar: "web", source: "uniguacu" },
  { proof: "devbox", pillar: "ai", source: "devbox" },
] as const satisfies ReadonlyArray<{ proof: string; pillar: PillarId; source: SourceId }>;

export type StoryBar = {
  id: CareerId;
  kind: "engineering" | "operations";
  start: YearMonth;
  end: YearMonth | null;
  lane: number;
  current: boolean;
  x0: number;
  x1: number;
  y: number;
  /** T3 target: left-center point and scale of the bar box. */
  to: { x: number; y: number; sx: number; sy: number };
};

export function storyTimeline(now: YearMonth) {
  const { lanes, laneCount } = packLanes(CAREER, now);
  const first = monthIndex(TIMELINE.start);
  const span = monthIndex(now) + 1 - first;
  const xAt = (month: number) => TIMELINE.left + ((month - first) / span) * (TIMELINE.right - TIMELINE.left);
  const base = atlasPoint(ATLAS.base);
  const fork = atlasPoint(ATLAS.fork);

  const bars: StoryBar[] = lanes.map((item) => {
    const x0 = xAt(monthIndex(item.start));
    const x1 = xAt(monthIndex(item.end ?? now) + 1);
    const to =
      item.id === "atlas"
        ? { x: base.x, y: base.y, sx: (fork.x - base.x) / (x1 - x0), sy: TRUNK_H / TIMELINE.barH }
        : { x: x0, y: STRIP.laneY[item.lane], sx: 1, sy: STRIP.scaleY };
    return { id: item.id, kind: item.kind, start: item.start, end: item.end, lane: item.lane, current: item.end === null, x0, x1, y: TIMELINE.laneY[item.lane], to };
  });

  const lastYear = Number(now.slice(0, 4));
  const years = Array.from({ length: lastYear - 2022 + 1 }, (_, i) => ({ year: 2022 + i, x: xAt(monthIndex(`${2022 + i}-01` as YearMonth)) }));
  return { bars, years, laneCount };
}

export function proofNodes(now: YearMonth) {
  const { bars } = storyTimeline(now);
  const bar = (id: CareerId) => bars.find((item) => item.id === id)!;
  const atlas = bar("atlas");
  const uniguacu = bar("uniguacu");
  const hero = (id: PillarId) => polar(PILLARS.find((pillar) => pillar.id === id)!.angleDeg, GEOMETRY.radius.pillar);

  // T2: the Atlas proofs land on the ends of the Atlas bar, 300+ on the start of UNIGUAÇU, DevBox parks on "now".
  const timeline: Record<PillarId, Point> = {
    mobile: { x: atlas.x0, y: atlas.y },
    product: { x: atlas.x1, y: atlas.y },
    web: { x: uniguacu.x0, y: uniguacu.y },
    ai: { x: TIMELINE.right, y: TIMELINE.axisY },
  };
  // T3: 4 apps → the apps block, white label → the clients, the rest follow the strip.
  const atlasScene: Record<PillarId, Point> = {
    mobile: atlasPoint(ATLAS.apps),
    product: atlasPoint(ATLAS.clients[1]),
    web: { x: uniguacu.x0, y: STRIP.laneY[uniguacu.lane] },
    ai: { x: TIMELINE.right, y: STRIP.axisY },
  };

  return PROOF_ORIGINS.map((origin, i) => ({
    ...origin,
    path: [hero(origin.pillar), { x: COLUMN.x, y: COLUMN.y[i] }, timeline[origin.pillar], atlasScene[origin.pillar]] as const,
  }));
}

/** The spine (T1 column) → time axis (T2) → strip axis (T3), as center, length and angle of one segment. */
export const SPINE = [
  { x: COLUMN.x, y: (COLUMN.y[0] + COLUMN.y[3]) / 2, length: COLUMN.y[3] - COLUMN.y[0], angle: 0 },
  { x: (TIMELINE.left + TIMELINE.right) / 2, y: TIMELINE.axisY, length: TIMELINE.right - TIMELINE.left, angle: -90 },
  { x: (TIMELINE.left + TIMELINE.right) / 2, y: STRIP.axisY, length: TIMELINE.right - TIMELINE.left, angle: -90 },
] as const;
