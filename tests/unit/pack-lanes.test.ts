import assert from "node:assert/strict";
import { test } from "node:test";

import { CAREER } from "../../src/data/career.ts";
import { packLanes } from "../../src/lib/pack-lanes.ts";

test("intervalos que coexistem ficam em trilhas diferentes", () => {
  const { lanes, laneCount } = packLanes(CAREER, "2026-10");
  const lane = Object.fromEntries(lanes.map((item) => [item.id, item.lane]));
  assert.equal(laneCount, 2);
  assert.notEqual(lane.atlas, lane.slingui);
  assert.notEqual(lane.gocoffee, lane.atlas); // Go Coffee termina em dez/2024, Atlas começa em nov/2024
  assert.notEqual(lane.gocoffee, lane.marcondes);
  assert.notEqual(lane.atlas, lane.uniguacu); // mai/2026 compartilhado: meses inclusivos
});

test("meses são inclusivos e intervalo aberto vai até now", () => {
  const items = [
    { id: "a", start: "2024-01", end: "2024-05" },
    { id: "b", start: "2024-05", end: null },
    { id: "c", start: "2024-06", end: "2024-07" },
  ] as const;
  const { lanes } = packLanes(items, "2024-12");
  const lane = Object.fromEntries(lanes.map((i) => [i.id, i.lane]));
  assert.notEqual(lane.a, lane.b);
  assert.equal(lane.c, lane.a);
});

test("saída é determinística e preserva a ordem de entrada", () => {
  const first = packLanes(CAREER, "2026-10");
  const second = packLanes(CAREER, "2026-10");
  assert.deepEqual(first, second);
  assert.deepEqual(first.lanes.map((i) => i.id), CAREER.map((i) => i.id));
});
