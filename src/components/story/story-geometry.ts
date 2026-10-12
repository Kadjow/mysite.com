import { HORIZONTAL as ATLAS } from "../diagrams/atlas-layout.ts";
import type { ClawdexLayout } from "../diagrams/clawdex-layout.ts";
import type { DevboxLayout } from "../diagrams/devbox-layout.ts";
import { GEOMETRY, PILLARS, polar, type PillarId } from "../hero/instrument-geometry.ts";
import { CAREER, monthIndex, type CareerId, type YearMonth } from "../../data/career.ts";
import { CAPABILITIES, EVIDENCE, SOURCES, SOURCE_ORDER, type CapabilityId, type SourceId } from "../../data/evidence.ts";
import { packLanes } from "../../lib/pack-lanes.ts";

/**
 * Story stage geometry (blueprint §4–§5). Every layer draws in the instrument's coordinate system (viewBox 440), so a
 * pillar node and the node that replaces it sit on the same pixel: the swap is invisible and the node seems to travel.
 *
 * A node's path is [Hero, T1 proofs column, T2 timeline, T3 Atlas, T4 matrix cell, T5 DevBox inspect, DevBox up,
 * respiro point, T6 ClawDex agent]; CSS composes the position as P0 + Σ (Pᵢ − Pᵢ₋₁)·kᵢ, with kᵢ the progress of each
 * transition (story.css). Only the DevBox node travels past T4: the others stay on their cells and leave with T5.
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

  return PROOF_ORIGINS.map((origin, i) => {
    const cell = matrixCell(origin.pillar, origin.source);
    const after: Point[] =
      origin.pillar === "ai"
        ? [DEVBOX_STAGE.main[0], DEVBOX_STAGE.main[3], RESPIRO, CLAWDEX_STAGE.agent]
        : [cell, cell, cell, cell];
    return {
      ...origin,
      path: [hero(origin.pillar), { x: COLUMN.x, y: COLUMN.y[i] }, timeline[origin.pillar], atlasScene[origin.pillar], cell, ...after] as const,
    };
  });
}

/** The spine (T1 column) → time axis (T2) → strip axis (T3), as center, length and angle of one segment. */
export const SPINE = [
  { x: COLUMN.x, y: (COLUMN.y[0] + COLUMN.y[3]) / 2, length: COLUMN.y[3] - COLUMN.y[0], angle: 0 },
  { x: (TIMELINE.left + TIMELINE.right) / 2, y: TIMELINE.axisY, length: TIMELINE.right - TIMELINE.left, angle: -90 },
  { x: (TIMELINE.left + TIMELINE.right) / 2, y: STRIP.axisY, length: TIMELINE.right - TIMELINE.left, angle: -90 },
] as const;

/**
 * T4: the evidence matrix. Rows = capabilities, columns = SOURCE_ORDER grouped by kind (experience · project · lab ·
 * education). A dot = a relation declared in evidence.ts, nothing else. Row names hang right-aligned at `labelX`;
 * column names stand vertically on `headerY`.
 */
export const MATRIX = {
  rowY: { web: 186, mobile: 216, product: 246, architecture: 276, ai: 306 },
  labelX: 136,
  headerY: 170,
  x0: 150,
  step: 22,
  groupGap: 10,
  lineX: [140, 410],
} as const satisfies { rowY: Record<CapabilityId, number>; [key: string]: unknown };

export const MATRIX_COLUMNS: Record<SourceId, number> = (() => {
  const out = {} as Record<SourceId, number>;
  let x = MATRIX.x0 - MATRIX.step;
  SOURCE_ORDER.forEach((source, i) => {
    const groupChange = i > 0 && SOURCES[source].kind !== SOURCES[SOURCE_ORDER[i - 1]].kind;
    x += MATRIX.step + (groupChange ? MATRIX.groupGap : 0);
    out[source] = x;
  });
  return out;
})();

export const matrixCell = (capability: CapabilityId, source: SourceId): Point => ({ x: MATRIX_COLUMNS[source], y: MATRIX.rowY[capability] });

export const MATRIX_ROWS = Object.keys(CAPABILITIES) as CapabilityId[];

/**
 * Every evidence dot of the matrix, straight from EVIDENCE (row order, then display order). T4: the Atlas clusters
 * collapse onto the Atlas column — the two proof nodes already standing on the diagram land on their cells
 * (`node`: drawn by the node itself), architecture × Atlas rises from the diagram's delivery rail (`from`). Every other
 * dot appears on its own cell.
 */
export const matrixDots = () =>
  MATRIX_ROWS.flatMap((capability) =>
    (EVIDENCE[capability] as readonly SourceId[]).map((source) => {
      const at = matrixCell(capability, source);
      const node = PROOF_ORIGINS.some((origin) => origin.pillar === capability && origin.source === source);
      const from = capability === "architecture" && source === "atlas" ? atlasPoint(ATLAS.rail[1]) : at;
      return { capability, source, ...at, from, node };
    }),
  );

/**
 * T5: the DevBox column becomes the rail. Main flow on the column itself, under its header (which stays), auxiliary
 * commands in a muted column to the right, the production boundary below: the rail ends before it (same invariant as
 * the inline figure).
 */
export const DEVBOX_STAGE: DevboxLayout = {
  w: CANVAS,
  h: CANVAS,
  main: [200, 250, 300, 350].map((y) => ({ x: MATRIX_COLUMNS.devbox, y })),
  aux: [200, 250, 300, 350].map((y) => ({ x: 330, y })),
  boundary: [{ x: 150, y: 400 }, { x: 410, y: 400 }],
  boundaryLabel: { x: 150, y: 416 },
  vertical: true,
};

/** Respiro: the DevBox shrinks into the point that remains (its node), the stage goes quiet. */
export const RESPIRO: Point = { x: MATRIX_COLUMNS.devbox, y: 275 };

/**
 * T6: the remaining point becomes the agent. Same lanes as the vertical figure, drawn at the scale of the canvas:
 * Discord · agent · Linear on top, reads flow to the right, the mutation lane goes down through PREVIEW → gate →
 * CONFIRMED → EXECUTE, the human stays outside the agent's lane (right of the gate).
 */
export const CLAWDEX_STAGE: ClawdexLayout = {
  w: CANVAS,
  h: CANVAS,
  vertical: true,
  discord: { x: 60, y: 70 },
  agent: { x: 220, y: 70 },
  linear: { x: 380, y: 70 },
  split: { x: 220, y: 150 },
  readCorner: { x: 220, y: 150 },
  readEnd: { x: 400, y: 150 },
  preview: { x: 120, y: 220 },
  gate: { x: 120, y: 290 },
  confirmed: { x: 120, y: 350 },
  execute: { x: 120, y: 410 },
  human: { x: 340, y: 290 },
  discordLabel: { x: 60, y: 46 },
  agentLabel: { x: 220, y: 46 },
  linearLabel: { x: 380, y: 40 },
  memoryLabel: { x: 236, y: 102 },
  readLabel: { x: 236, y: 134 },
  freeLabel: { x: 400, y: 168 },
  mutationLabel: { x: 60, y: 186 },
  humanLabel: { x: 340, y: 266 },
  previewLabel: { x: 138, y: 220 },
  waitingLabel: { x: 138, y: 312 },
  confirmedLabel: { x: 138, y: 350 },
  executeLabel: { x: 138, y: 410 },
};
