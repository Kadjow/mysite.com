import type { CSSProperties, ReactNode } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import { HORIZONTAL, RANGES, VERTICAL, type ClawdexLayout } from "@/components/diagrams/clawdex-layout";
import { at, curve, line, stage, type Point } from "@/components/diagrams/diagram-utils";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["projects"]["diagrams"]["clawdex"];

/*
 * Two lanes, from the real decision "reads are separate from mutations": reads flow freely; a mutation goes
 * PREVIEW → WAITING FOR HUMAN → CONFIRMED → EXECUTE. The HUMAN node sits OUTSIDE the agent's lane and its
 * confirmation line goes down to the gate; the gate opens only after that line has arrived. The agent never
 * crosses the gate by itself and there is no self-approval edge. Stages and layouts: clawdex-layout.ts.
 */
type Range = readonly [number, number];
const s = ([a, b]: Range) => stage(a, b);

/** One orientation of the diagram; the story stage (T6) draws its own layout of it (story-geometry.ts). */
export function Frame({ copy, layout: L }: { copy: Copy; layout: ClawdexLayout }) {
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
