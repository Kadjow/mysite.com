import type { CSSProperties } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import { at, line, stage, type Point } from "@/components/diagrams/diagram-utils";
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
type Layout = {
  w: number;
  h: number;
  main: Point[]; // positions of the main nodes (first N of MAIN)
  aux: Point[];
  boundary: [Point, Point];
  boundaryLabel: Point;
  vertical: boolean;
};

const MAIN = ["inspect", "plan", "init", "up"];

const HORIZONTAL: Layout = {
  w: 640,
  h: 200,
  main: [{ x: 60, y: 70 }, { x: 190, y: 70 }, { x: 320, y: 70 }, { x: 450, y: 70 }],
  aux: [{ x: 60, y: 150 }, { x: 190, y: 150 }, { x: 320, y: 150 }, { x: 450, y: 150 }],
  boundary: [{ x: 540, y: 16 }, { x: 540, y: 184 }],
  boundaryLabel: { x: 552, y: 24 },
  vertical: false,
};

const VERTICAL: Layout = {
  w: 250,
  h: 340,
  main: [{ x: 40, y: 30 }, { x: 40, y: 100 }, { x: 40, y: 170 }, { x: 40, y: 240 }],
  aux: [{ x: 160, y: 30 }, { x: 160, y: 100 }, { x: 160, y: 170 }, { x: 160, y: 240 }],
  boundary: [{ x: 10, y: 296 }, { x: 240, y: 296 }],
  boundaryLabel: { x: 10, y: 316 },
  vertical: true,
};

function Frame({ commands, copy, layout: L }: { commands: string[]; copy: Copy; layout: Layout }) {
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

export function DevboxDiagram({ commands, copy }: { commands: string[]; copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="devbox-diagram">
      <Frame commands={commands} copy={copy} layout={HORIZONTAL} />
      <Frame commands={commands} copy={copy} layout={VERTICAL} />
    </DiagramFigure>
  );
}
