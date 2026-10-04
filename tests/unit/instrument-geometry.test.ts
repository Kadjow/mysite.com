import assert from "node:assert/strict";
import { test } from "node:test";

import {
  GEOMETRY,
  PHASES,
  PILLARS,
  arcPath,
  buildTicks,
  polar,
  toPercent,
} from "../../src/components/hero/instrument-geometry.ts";

test("arcos cobrem 360° menos os gaps, em ordem horária a partir do topo", () => {
  assert.deepEqual(PHASES.map((p) => p.id), ["idea", "build", "release", "evolve"]);
  const covered = PHASES.reduce((sum, p) => sum + (p.endDeg - p.startDeg), 0);
  assert.equal(covered, 360 - PHASES.length * GEOMETRY.gapDeg);
  assert.equal(PHASES[0].startDeg, GEOMETRY.gapDeg / 2);
});

test("ticks maiores coincidem com as fronteiras das fases", () => {
  const ticks = buildTicks();
  assert.equal(ticks.length, 4 * GEOMETRY.ticksPerPhase.lg);
  assert.deepEqual(ticks.filter((t) => t.major).map((t) => t.angle), [0, 90, 180, 270]);
  assert.equal(ticks.filter((t) => !t.fine).length, 4 * GEOMETRY.ticksPerPhase.base);
});

test("nenhum pillar fica numa fronteira de fase", () => {
  for (const pillar of PILLARS) {
    for (const boundary of [0, 90, 180, 270, 360]) {
      assert.ok(Math.abs(pillar.angleDeg - boundary) >= 10, `${pillar.id} perto de ${boundary}°`);
    }
  }
});

test("labels e nós ficam dentro do quadro (0–100%)", () => {
  const points = [
    ...PHASES.map((p) => polar(p.midDeg, GEOMETRY.radius.phaseLabel)),
    ...PILLARS.map((p) => polar(p.angleDeg, GEOMETRY.radius.pillar)),
  ];
  for (const point of points) {
    const pct = toPercent(point);
    assert.ok(pct.x >= 0 && pct.x <= 100 && pct.y >= 0 && pct.y <= 100, JSON.stringify(pct));
  }
});

test("polar: 0° é o topo e cresce no sentido horário", () => {
  const { center, radius } = GEOMETRY;
  assert.deepEqual(polar(0, radius.phase), { x: center, y: center - radius.phase });
  const east = polar(90, radius.phase);
  assert.ok(Math.abs(east.x - (center + radius.phase)) < 1e-9 && Math.abs(east.y - center) < 1e-9);
});

test("arcPath usa large-arc apenas acima de 180°", () => {
  assert.match(arcPath(100, 0, 90), / 0 0 1 /);
  assert.match(arcPath(100, 0, 200), / 0 1 1 /);
});

test("raios mantêm a hierarquia de camadas", () => {
  const r = GEOMETRY.radius;
  assert.ok(r.photo < r.pillar && r.pillar < r.phase && r.phase < r.gradMajorInner);
  assert.ok(r.gradMajorInner < r.gradMinorInner && r.gradMinorInner < r.gradOuter && r.gradOuter < GEOMETRY.center);
});
