import assert from "node:assert/strict";
import { test } from "node:test";

import { HORIZONTAL } from "../../src/components/diagrams/atlas-layout.ts";
import { GEOMETRY, PILLARS, polar } from "../../src/components/hero/instrument-geometry.ts";
import {
  CANVAS,
  PROOF_ORIGINS,
  SPINE,
  TIMELINE,
  atlasPoint,
  proofNodes,
  storyTimeline,
} from "../../src/components/story/story-geometry.ts";
import { CAREER } from "../../src/data/career.ts";
import { EVIDENCE } from "../../src/data/evidence.ts";

const NOW = "2026-10";

test("cada prova sai de um pilar que tem a fonte dela como evidência", () => {
  for (const origin of PROOF_ORIGINS) {
    assert.ok((EVIDENCE[origin.pillar] as readonly string[]).includes(origin.source), JSON.stringify(origin));
  }
  assert.deepEqual(PROOF_ORIGINS.map((o) => o.proof), ["publishedApps", "whiteLabel", "pages", "devbox"]);
});

test("o nó de cada prova nasce exatamente no nó do pilar do Hero", () => {
  for (const node of proofNodes(NOW)) {
    const pillar = PILLARS.find((p) => p.id === node.pillar)!;
    assert.deepEqual(node.path[0], polar(pillar.angleDeg, GEOMETRY.radius.pillar));
  }
});

test("T2: provas de experiência pousam na barra da própria fonte; DevBox estaciona em 'agora'", () => {
  const { bars } = storyTimeline(NOW);
  for (const node of proofNodes(NOW)) {
    const at = node.path[2];
    const bar = bars.find((b) => b.id === node.source);
    if (!bar) {
      assert.equal(node.source, "devbox");
      assert.deepEqual(at, { x: TIMELINE.right, y: TIMELINE.axisY });
      continue;
    }
    assert.equal(at.y, bar.y, node.proof);
    assert.ok(at.x >= bar.x0 && at.x <= bar.x1, node.proof);
  }
});

test("linha do tempo: períodos reais, dentro do eixo, trilhas suficientes", () => {
  const { bars, laneCount } = storyTimeline(NOW);
  assert.ok(laneCount <= TIMELINE.laneY.length);
  assert.equal(bars.length, CAREER.length);
  for (const bar of bars) {
    assert.ok(bar.x0 >= TIMELINE.left && bar.x1 <= TIMELINE.right + 0.001 && bar.x0 < bar.x1, bar.id);
  }
  const uniguacu = bars.find((b) => b.id === "uniguacu")!;
  assert.ok(uniguacu.current);
  assert.ok(Math.abs(uniguacu.x1 - TIMELINE.right) < 0.001);
});

test("T3: a barra Atlas vira o tronco base → fork do diagrama", () => {
  const atlas = storyTimeline(NOW).bars.find((b) => b.id === "atlas")!;
  const base = atlasPoint(HORIZONTAL.base);
  const fork = atlasPoint(HORIZONTAL.fork);
  assert.deepEqual({ x: atlas.to.x, y: atlas.to.y }, base);
  assert.ok(Math.abs(atlas.to.sx * (atlas.x1 - atlas.x0) - (fork.x - base.x)) < 0.001);
});

test("todo ponto do palco cabe no canvas do instrumento", () => {
  const inside = (p: { x: number; y: number }) => p.x >= 0 && p.x <= CANVAS && p.y >= 0 && p.y <= CANVAS;
  for (const node of proofNodes(NOW)) node.path.forEach((p, i) => assert.ok(inside(p), `${node.proof} #${i}`));
  for (const s of SPINE) assert.ok(inside(s), JSON.stringify(s));
  for (const key of ["base", "fork", "apps", "tools"] as const) assert.ok(inside(atlasPoint(HORIZONTAL[key])), key);
});
