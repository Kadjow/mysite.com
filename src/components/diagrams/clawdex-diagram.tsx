import type { CSSProperties, ReactNode } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import { at, curve, line, stage, type Point } from "@/components/diagrams/diagram-utils";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["projects"]["diagrams"]["clawdex"];

/*
 * Two lanes, from the real decision "reads are separate from mutations": reads flow freely; a mutation goes
 * PREVIEW → WAITING FOR HUMAN → CONFIRMED → EXECUTE. The HUMAN node sits OUTSIDE the agent's lane and its
 * confirmation line goes down to the gate; the gate opens only after that line has arrived. The agent never
 * crosses the gate by itself and there is no self-approval edge.
 *
 * Stages on --p (G4: calibrate here only). INVARIANT (e2e-tested with --p pinned): `human` ends before
 * `gateOpen` starts. Every stage ends at or before 1.
 *   nodes     0.00–0.10   Discord · agent · Linear
 *   edges     0.05–0.20   Discord → agent ↔ Linear
 *   memory    0.15–0.25
 *   read      0.20–0.35   read lane flows freely to the end
 *   preview   0.30–0.42   mutation lane reaches PREVIEW and the closed gate
 *   waiting   0.42–0.50   gate shown CLOSED, "waiting for human"
 *   human     0.50–0.65   human node appears, confirmation line draws to the gate
 *   gateOpen  0.65–0.72   gate opens, "confirmed"
 *   execute   0.72–0.90   the lane continues to EXECUTE
 */
const RANGES = {
  nodes: [0, 0.1], edges: [0.05, 0.2], memory: [0.15, 0.25], read: [0.2, 0.35], preview: [0.3, 0.42],
  waiting: [0.42, 0.5], humanNode: [0.5, 0.56], humanLine: [0.56, 0.65], gateOpen: [0.65, 0.72], execute: [0.72, 0.9],
} as const;
type Range = readonly [number, number];
const s = ([a, b]: Range) => stage(a, b);

type Layout = {
  w: number;
  h: number;
  vertical: boolean;
  discord: Point;
  agent: Point;
  linear: Point;
  split: Point; // where the agent's trunk splits into the two lanes
  readCorner: Point; // horizontal layout only: the read lane turns here
  readEnd: Point;
  preview: Point;
  gate: Point;
  confirmed: Point;
  execute: Point;
  human: Point;
  // labels
  discordLabel: Point;
  agentLabel: Point;
  linearLabel: Point;
  memoryLabel: Point;
  readLabel: Point;
  freeLabel: Point;
  mutationLabel: Point;
  humanLabel: Point;
  previewLabel: Point;
  waitingLabel: Point;
  confirmedLabel: Point;
  executeLabel: Point;
};

const HORIZONTAL: Layout = {
  w: 720,
  h: 300,
  vertical: false,
  discord: { x: 60, y: 60 },
  agent: { x: 300, y: 60 },
  linear: { x: 600, y: 60 },
  split: { x: 300, y: 170 },
  readCorner: { x: 300, y: 250 },
  readEnd: { x: 660, y: 250 },
  preview: { x: 380, y: 170 },
  gate: { x: 490, y: 170 },
  confirmed: { x: 580, y: 170 },
  execute: { x: 670, y: 170 },
  human: { x: 490, y: 112 },
  discordLabel: { x: 60, y: 36 },
  agentLabel: { x: 300, y: 36 },
  linearLabel: { x: 600, y: 36 },
  memoryLabel: { x: 284, y: 100 },
  readLabel: { x: 312, y: 230 },
  freeLabel: { x: 660, y: 230 },
  mutationLabel: { x: 312, y: 192 },
  humanLabel: { x: 508, y: 112 },
  previewLabel: { x: 380, y: 150 },
  waitingLabel: { x: 490, y: 212 },
  confirmedLabel: { x: 580, y: 150 },
  executeLabel: { x: 670, y: 194 },
};

const VERTICAL: Layout = {
  w: 250,
  h: 590,
  vertical: true,
  discord: { x: 35, y: 36 },
  agent: { x: 125, y: 36 },
  linear: { x: 205, y: 36 },
  split: { x: 125, y: 200 },
  readCorner: { x: 125, y: 200 },
  readEnd: { x: 236, y: 200 },
  preview: { x: 50, y: 270 },
  gate: { x: 50, y: 370 },
  confirmed: { x: 50, y: 455 },
  execute: { x: 50, y: 535 },
  human: { x: 205, y: 370 },
  discordLabel: { x: 35, y: 66 },
  agentLabel: { x: 125, y: 66 },
  linearLabel: { x: 205, y: 70 },
  memoryLabel: { x: 140, y: 132 },
  readLabel: { x: 140, y: 182 },
  // Below the read lane, at its end: on one line with "read" the two words touched in pt-BR ("LEITURALIVRE").
  freeLabel: { x: 236, y: 218 },
  mutationLabel: { x: 4, y: 232 },
  humanLabel: { x: 205, y: 346 },
  previewLabel: { x: 68, y: 270 },
  waitingLabel: { x: 68, y: 398 },
  confirmedLabel: { x: 68, y: 455 },
  executeLabel: { x: 68, y: 535 },
};

function Frame({ copy, layout: L }: { copy: Copy; layout: Layout }) {
  const v = L.vertical;
  const edge = (from: string, to: string, d: string, range: Range, className?: string, extra?: Record<string, string>) => (
    <path key={`${from}>${to}`} d={d} pathLength={1} data-edge="" data-from={from} data-to={to} className={className} style={s(range)} {...extra} />
  );
  const label = (
    key: string,
    p: Point,
    range: Range,
    align: "start" | "center" | "end",
    children: ReactNode,
    extra?: Record<string, string>,
    lang?: string,
  ) => (
    <li key={key} lang={lang} data-align={align} style={{ ...at(p, L.w, L.h), ...s(range) }} {...extra}>
      {children}
    </li>
  );
  // Gate: two bars that close the lane and slide apart (perpendicular to it) when the stage runs.
  const g = L.gate;
  const bar = (which: "a" | "b") => {
    const sign = which === "a" ? -1 : 1;
    return v ? (
      <rect data-gate-bar={which} x={g.x + (sign < 0 ? -12 : 0)} y={g.y - 3} width={12} height={6} />
    ) : (
      <rect data-gate-bar={which} x={g.x - 3} y={g.y + (sign < 0 ? -12 : 0)} width={6} height={12} />
    );
  };

  return (
    <div className="clawdex-diagram__frame" data-orientation={v ? "vertical" : "horizontal"}>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
        {[L.discord, L.linear].map((p, i) => (
          <g key={i} data-node="" style={s(RANGES.nodes)}>
            <circle cx={p.x} cy={p.y} r={6} className="clawdex-diagram__endpoint" />
          </g>
        ))}
        <g data-node="" style={s(RANGES.nodes)}>
          <circle cx={L.agent.x} cy={L.agent.y} r={10} className="clawdex-diagram__agent" />
        </g>
        {edge("discord", "agent", line(L.discord, L.agent), RANGES.edges)}
        {edge("agent", "linear", line(L.agent, L.linear), RANGES.edges)}
        {edge("agent", "split", line({ x: L.agent.x, y: L.agent.y + 12 }, L.split), RANGES.read)}
        {v ? null : edge("split", "read-corner", line(L.split, L.readCorner), RANGES.read)}
        {edge(v ? "split" : "read-corner", "read-end", line(L.readCorner, L.readEnd), RANGES.read, "clawdex-diagram__read")}
        {edge("split", "preview", v ? curve(L.split, L.preview, true) : line(L.split, L.preview), RANGES.preview, "clawdex-diagram__mutation")}
        {edge("preview", "gate", line(L.preview, L.gate), RANGES.preview, "clawdex-diagram__mutation")}
        {edge("gate", "execute", line(L.gate, L.execute), RANGES.execute, "clawdex-diagram__mutation")}
        <g data-node="" data-human="" style={s(RANGES.humanNode)}>
          <circle cx={L.human.x} cy={L.human.y} r={7} className="clawdex-diagram__human" />
        </g>
        {edge("human", "gate", line(L.human, L.gate), RANGES.humanLine, "clawdex-diagram__human-line", { "data-human-line": "" })}
        <g data-gate="" style={{ ...s(RANGES.gateOpen), "--vertical": v ? 1 : 0 } as CSSProperties}>
          {bar("a")}
          {bar("b")}
        </g>
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        {label("discord", L.discordLabel, RANGES.nodes, "center", "Discord", undefined, "en")}
        {label("agent", L.agentLabel, RANGES.nodes, "center", copy.agent)}
        {label("linear", L.linearLabel, RANGES.nodes, "center", v ? <>Linear<br />GraphQL</> : "Linear · GraphQL", undefined, "en")}
        {label("memory", L.memoryLabel, RANGES.memory, v ? "start" : "end", copy.memory, { "data-quiet": "", "data-wrap": "" })}
        {label("read", L.readLabel, RANGES.read, "start", copy.read)}
        {label("free", L.freeLabel, RANGES.read, "end", copy.free)}
        {label("mutation", L.mutationLabel, RANGES.preview, "start", copy.mutation)}
        {label("human", L.humanLabel, RANGES.humanNode, v ? "center" : "start", copy.human, { "data-human-label": "" })}
        {label("preview", L.previewLabel, RANGES.preview, v ? "start" : "center", copy.states.preview, { "data-state": "preview" })}
        {label("waiting", L.waitingLabel, RANGES.waiting, v ? "start" : "center", copy.states.waiting, { "data-state": "waiting" })}
        {label("confirmed", L.confirmedLabel, RANGES.gateOpen, v ? "start" : "center", copy.states.confirmed, { "data-state": "confirmed" })}
        {label("execute", L.executeLabel, RANGES.execute, v ? "start" : "center", copy.states.execute, { "data-state": "execute" })}
      </ul>
    </div>
  );
}

export function ClawdexDiagram({ copy }: { copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="clawdex-diagram">
      <Frame copy={copy} layout={HORIZONTAL} />
      <Frame copy={copy} layout={VERTICAL} />
    </DiagramFigure>
  );
}
