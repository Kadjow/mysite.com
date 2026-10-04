import type { YearMonth } from "../data/career";

const index = (ym: YearMonth) => {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
};

/**
 * Greedy interval packing by start date. Months are inclusive: sharing a month means overlap.
 * It only imports a type (erased) and repeats the month math so node --test needs no module resolution.
 */
export function packLanes<T extends { start: YearMonth; end: YearMonth | null }>(items: readonly T[], now: YearMonth) {
  const laneEnds: number[] = [];
  const assigned = new Map<T, number>();
  const byStart = [...items].sort((a, b) => index(a.start) - index(b.start));

  for (const item of byStart) {
    const start = index(item.start);
    const end = index(item.end ?? now);
    let lane = laneEnds.findIndex((laneEnd) => laneEnd < start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = end;
    assigned.set(item, lane);
  }

  return {
    lanes: items.map((item) => ({ ...item, lane: assigned.get(item)! })),
    laneCount: laneEnds.length,
  };
}
