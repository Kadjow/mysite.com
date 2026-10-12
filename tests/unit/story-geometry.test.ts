import assert from "node:assert/strict";
import { test } from "node:test";

import { HORIZONTAL } from "../../src/components/diagrams/atlas-layout.ts";
import { HORIZONTAL as CLAWDEX_H, RANGES, VERTICAL as CLAWDEX_V } from "../../src/components/diagrams/clawdex-layout.ts";
import { GEOMETRY, PILLARS, polar } from "../../src/components/hero/instrument-geometry.ts";
import {
  CANVAS,
  CLAWDEX_STAGE,
  DEVBOX_STAGE,
  MATRIX,
  MATRIX_COLUMNS,
  PROOF_ORIGINS,
  RESPIRO,
  SPINE,
  TIMELINE,
  atlasPoint,
  matrixCell,
  matrixDots,
  proofNodes,
  storyTimeline,
} from "../../src/components/story/story-geometry.ts";
import { CAREER } from "../../src/data/career.ts";
import { EVIDENCE, SOURCE_ORDER, SOURCES } from "../../src/data/evidence.ts";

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

test("T4: a matriz do palco desenha exatamente as relações de evidence.ts", () => {
  const dots = matrixDots();
  const declared = Object.entries(EVIDENCE).flatMap(([capability, sources]) => sources.map((source) => `${capability}:${source}`));
  assert.deepEqual(dots.map((d) => `${d.capability}:${d.source}`).sort(), declared.sort());
  assert.equal(dots.length, 18);
  for (const dot of dots) assert.deepEqual({ x: dot.x, y: dot.y }, matrixCell(dot.capability, dot.source));
});

test("T4: colunas na ordem de SOURCE_ORDER, agrupadas por tipo, dentro do canvas", () => {
  const xs = SOURCE_ORDER.map((source) => MATRIX_COLUMNS[source]);
  for (let i = 1; i < xs.length; i++) {
    const gap = xs[i] - xs[i - 1];
    const sameKind = SOURCES[SOURCE_ORDER[i]].kind === SOURCES[SOURCE_ORDER[i - 1]].kind;
    assert.equal(gap, sameKind ? MATRIX.step : MATRIX.step + MATRIX.groupGap, SOURCE_ORDER[i]);
  }
  assert.ok(xs[0] > MATRIX.labelX && xs.at(-1)! < CANVAS);
});

test("T4: cada nó de prova pousa na célula da própria fonte; só arquitetura × Atlas sobe do diagrama", () => {
  for (const node of proofNodes(NOW)) {
    assert.deepEqual(node.path[4], matrixCell(node.pillar, node.source), node.proof);
    assert.ok((EVIDENCE[node.pillar] as readonly string[]).includes(node.source), node.proof);
  }
  const dots = matrixDots();
  assert.deepEqual(
    dots.filter((d) => d.node).map((d) => `${d.capability}:${d.source}`).sort(),
    PROOF_ORIGINS.map((o) => `${o.pillar}:${o.source}`).sort(),
  );
  const travelling = dots.filter((d) => d.from.x !== d.x || d.from.y !== d.y);
  assert.deepEqual(travelling.map((d) => `${d.capability}:${d.source}`), ["architecture:atlas"]);
  assert.deepEqual(travelling[0].from, atlasPoint(HORIZONTAL.rail[1]));
});

test("T5: a coluna DevBox vira o trilho; o fluxo termina antes da fronteira de produção", () => {
  for (const point of DEVBOX_STAGE.main) assert.equal(point.x, MATRIX_COLUMNS.devbox);
  const last = DEVBOX_STAGE.main.at(-1)!;
  assert.ok(DEVBOX_STAGE.boundary[0].y - last.y > 20);
  assert.equal(DEVBOX_STAGE.boundary[0].y, DEVBOX_STAGE.boundary[1].y);
  for (const point of DEVBOX_STAGE.aux) assert.ok(point.y < DEVBOX_STAGE.boundary[0].y);
  // The DevBox node: its cell (ai × devbox), inspect, up, the point that remains, the agent.
  const devbox = proofNodes(NOW).find((n) => n.source === "devbox")!;
  assert.deepEqual(devbox.path.slice(4), [matrixCell("ai", "devbox"), DEVBOX_STAGE.main[0], last, RESPIRO, CLAWDEX_STAGE.agent]);
  for (const node of proofNodes(NOW).filter((n) => n.source !== "devbox")) {
    assert.ok(node.path.slice(4).every((p) => p === node.path[4]), `${node.proof} fica na própria célula`);
  }
});

test("T6 ClawDex: o humano termina antes do portão abrir; humano fora da pista do agente (inline e palco)", () => {
  assert.ok(RANGES.humanLine[1] <= RANGES.gateOpen[0]);
  assert.ok(RANGES.humanNode[1] <= RANGES.humanLine[0]);
  for (const range of Object.values(RANGES)) assert.ok(range[0] < range[1] && range[1] <= 1);
  for (const [name, layout] of [["horizontal", CLAWDEX_H], ["vertical", CLAWDEX_V], ["stage", CLAWDEX_STAGE]] as const) {
    // The mutation lane is a line through preview → gate → confirmed → execute; the human is off it.
    const lane = layout.vertical ? (p: { x: number }) => p.x : (p: { y: number }) => p.y;
    for (const key of ["preview", "confirmed", "execute"] as const) assert.equal(lane(layout[key] as never), lane(layout.gate as never), `${name} ${key}`);
    assert.ok(Math.abs(lane(layout.human as never) - lane(layout.gate as never)) > 20, `${name}: humano fora da pista`);
  }
  for (const [key, p] of Object.entries(CLAWDEX_STAGE)) {
    if (typeof p === "object") assert.ok(p.x >= 0 && p.x <= CANVAS && p.y >= 0 && p.y <= CANVAS, key);
  }
});
