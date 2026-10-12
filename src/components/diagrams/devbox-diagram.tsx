import type { CSSProperties } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import { MAIN, HORIZONTAL, VERTICAL, type DevboxLayout } from "@/components/diagrams/devbox-layout";
import { at, line, stage } from "@/components/diagrams/diagram-utils";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["projects"]["diagrams"]["devbox"];

/*
 * Real commands only (the order described in `built`): inspect → plan → init → up is the main flow;
 * doctor · fidelity · down · reset hang off it as a muted secondary branch. No terminal, no output, no logs.
 * The dashed "production" boundary materializes the real decision "never connects to production": the main
 * flow ends before it, in both orientations (tests/e2e/projects.spec.ts).
 *
 * Stages on --p (G4: calibrate here only). Every stage ends at or before 1.
 *   main      0.00–0.62   rail + nodes, the narrative playhead travels it once
 *   boundary  0.62–0.80   dashed production line
 *   aux       0.78–1.00   secondary commands
 */
/** One orientation of the diagram; the story stage (T5) draws its own layout of it (story-geometry.ts). */
export function Frame({ commands, copy, layout: L }: { commands: readonly string[]; copy: Copy; layout: DevboxLayout }) {
  const main = MAIN.filter((command) => commands.includes(command));
  const aux = commands.filter((command) => !MAIN.includes(command));
  const first = L.main[0];
  const last = L.main[main.length - 1];
  const travel = L.vertical ? last.y - first.y : last.x - first.x;

  return (
    <div className="devbox-diagram__frame" data-orientation={L.vertical ? "vertical" : "horizontal"}>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
        <path d={line(first, last)} pathLength={1} data-edge="" data-from={main[0]} data-to={main[main.length - 1]} className="devbox-diagram__rail" style={stage(0, 0.62)} />
        {main.map((command, i) => (
          <g key={command} data-node="" style={stage(i * 0.15, i * 0.15 + 0.08)}>
            <circle cx={L.main[i].x} cy={L.main[i].y} r={6} className="devbox-diagram__node" />
          </g>
        ))}
        <g className="devbox-diagram__playhead" style={{ ...stage(0, 0.62), "--travel": travel, "--vertical": L.vertical ? 1 : 0 } as CSSProperties}>
          <circle cx={first.x} cy={first.y} r={3.5} />
        </g>
        <path d={line(L.boundary[0], L.boundary[1])} data-boundary="" className="devbox-diagram__boundary" style={stage(0.62, 0.8)} />
        {aux.map((command, i) => (
          <g key={command} data-node="" style={stage(0.78 + i * 0.05, 0.85 + i * 0.05)}>
            <circle cx={L.aux[i].x} cy={L.aux[i].y} r={4} className="devbox-diagram__aux" />
          </g>
        ))}
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        {main.map((command, i) => (
          <li
            key={command}
            lang="en"
            data-align={L.vertical ? "start" : "center"}
            style={{ ...at(L.vertical ? { x: L.main[i].x + 18, y: L.main[i].y } : { x: L.main[i].x, y: L.main[i].y - 22 }, L.w, L.h), ...stage(i * 0.15, i * 0.15 + 0.1) }}
          >
            {command}
          </li>
        ))}
        {aux.map((command, i) => (
          <li
            key={command}
            lang="en"
            data-align={L.vertical ? "start" : "center"}
            className="devbox-diagram__aux-label"
            style={{ ...at(L.vertical ? { x: L.aux[i].x + 14, y: L.aux[i].y } : { x: L.aux[i].x, y: L.aux[i].y + 22 }, L.w, L.h), ...stage(0.8 + i * 0.045, 0.86 + i * 0.045) }}
          >
            {command}
          </li>
        ))}
        <li data-align="start" className="devbox-diagram__boundary-label" style={{ ...at(L.boundaryLabel, L.w, L.h), ...stage(0.7, 0.8) }}>
          {copy.boundary}
        </li>
      </ul>
    </div>
  );
}

export function DevboxDiagram({ commands, copy }: { commands: readonly string[]; copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="devbox-diagram">
      <Frame commands={commands} copy={copy} layout={HORIZONTAL} />
      <Frame commands={commands} copy={copy} layout={VERTICAL} />
    </DiagramFigure>
  );
}
