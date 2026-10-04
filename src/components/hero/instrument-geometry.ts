export type PhaseId = "idea" | "build" | "release" | "evolve";
export type PillarId = "web" | "mobile" | "product" | "ai";

// Gate G2: radii, pillar angles and photo size are calibrated here and only here.
export const GEOMETRY = {
  viewBox: 440,
  center: 220,
  radius: {
    gradOuter: 196,
    gradMinorInner: 189,
    gradMajorInner: 180,
    phase: 170,
    phaseLabel: 206,
    pillar: 141,
    photo: 112,
  },
  gapDeg: 4,
  ticksPerPhase: { base: 6, lg: 12 },
} as const;

const PHASE_IDS: PhaseId[] = ["idea", "build", "release", "evolve"];

export const PHASES = PHASE_IDS.map((id, index) => {
  const startDeg = index * 90 + GEOMETRY.gapDeg / 2;
  const endDeg = (index + 1) * 90 - GEOMETRY.gapDeg / 2;
  return { id, startDeg, endDeg, midDeg: index * 90 + 45 };
});

// Domains, not phases: deliberately off the phase mid-points and boundaries.
export const PILLARS: ReadonlyArray<{ id: PillarId; angleDeg: number; target: string }> = [
  { id: "web", angleDeg: 22, target: "#uniguacu" },
  { id: "mobile", angleDeg: 118, target: "#atlas" },
  { id: "product", angleDeg: 202, target: "#capacidades-product" },
  { id: "ai", angleDeg: 298, target: "#clawdex" },
];

export function polar(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: GEOMETRY.center + radius * Math.sin(rad),
    y: GEOMETRY.center - radius * Math.cos(rad),
  };
}

export function arcPath(radius: number, startDeg: number, endDeg: number) {
  const start = polar(startDeg, radius);
  const end = polar(endDeg, radius);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/**
 * Arrow from the end of "evolve" back into "idea": the cycle continues after release.
 * Drawn just inside the phase ring so it reads as its own stroke, with a chevron head pointing clockwise.
 */
export function closurePath() {
  const r = GEOMETRY.radius.phase - 12;
  const endDeg = 14;
  const from = polar(342, r);
  const tip = polar(endDeg, r);
  const rad = (endDeg * Math.PI) / 180;
  const along = { x: Math.cos(rad), y: Math.sin(rad) }; // clockwise tangent
  const out = { x: Math.sin(rad), y: -Math.cos(rad) }; // radial
  const head = (side: number) => ({
    x: tip.x - 7 * along.x + side * 4.5 * out.x,
    y: tip.y - 7 * along.y + side * 4.5 * out.y,
  });
  const a = head(1);
  const b = head(-1);
  return `M ${from.x} ${from.y} A ${r} ${r} 0 0 1 ${tip.x} ${tip.y} M ${a.x} ${a.y} L ${tip.x} ${tip.y} L ${b.x} ${b.y}`;
}

export function toPercent(point: { x: number; y: number }) {
  return { x: (point.x / GEOMETRY.viewBox) * 100, y: (point.y / GEOMETRY.viewBox) * 100 };
}

export function buildTicks() {
  const total = 4 * GEOMETRY.ticksPerPhase.lg;
  const step = 360 / total;
  const keepEvery = GEOMETRY.ticksPerPhase.lg / GEOMETRY.ticksPerPhase.base;
  return Array.from({ length: total }, (_, i) => ({
    angle: i * step,
    major: i % GEOMETRY.ticksPerPhase.lg === 0,
    fine: i % keepEvery !== 0,
  }));
}
