import type { CSSProperties, ReactNode } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import { at, curve, line, stage, type Point } from "@/components/diagrams/diagram-utils";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["experience"]["atlas"]["diagram"];

/*
 * Only aggregate facts declared by the case: 1 codebase → 3 white label clients; 4 published apps → Play Store
 * and App Store; a build/tests/distribution pipeline. NO relation between a client and an app exists in the
 * data, so none is drawn: the clients block and the apps block are separate, and no edge reaches "apps" from
 * the base or from a client (tests/e2e/diagrams.spec.ts asserts the edge list).
 *
 * Stages on --p (G4: calibrate here only):
 *   base      0.00–0.10   1 codebase node
 *   trunk     0.06–0.20   base → fork
 *   split     0.18–0.42   three branches (aggregate: no per-client identity)
 *   clients   0.34–0.50   client nodes settle
 *   apps      0.50–0.60   "4 apps" block (separate from the clients block)
 *   stores    0.58–0.80   apps → Play Store · App Store
 *   pipeline  0.78–1.00   build → tests → distribution rail, then the tools
 *   Every stage ends at or before 1 (e2e: at --p = 1 every node, edge and label is fully drawn).
 */
type Layout = {
  w: number;
  h: number;
  base: Point;
  baseLabel: Point;
  fork: Point;
  clients: Point[];
  clientsLabel: Point;
  apps: Point;
  appsLabel: Point;
  stores: [Point, Point];
  storeLabels: [Point, Point];
  rail: [Point, Point, Point];
  railLabels: [Point, Point, Point];
  tools: Point;
};

const HORIZONTAL: Layout = {
  w: 640,
  h: 262,
  base: { x: 40, y: 48 },
  baseLabel: { x: 28, y: 74 },
  fork: { x: 150, y: 48 },
  clients: [{ x: 300, y: 22 }, { x: 300, y: 48 }, { x: 300, y: 74 }],
  clientsLabel: { x: 322, y: 48 },
  apps: { x: 40, y: 150 },
  appsLabel: { x: 28, y: 122 },
  stores: [{ x: 300, y: 124 }, { x: 300, y: 176 }],
  storeLabels: [{ x: 322, y: 124 }, { x: 322, y: 176 }],
  rail: [{ x: 40, y: 230 }, { x: 320, y: 230 }, { x: 600, y: 230 }],
  railLabels: [{ x: 28, y: 208 }, { x: 320, y: 208 }, { x: 612, y: 208 }],
  tools: { x: 320, y: 252 },
};

const VERTICAL: Layout = {
  w: 250,
  h: 640,
  base: { x: 125, y: 28 },
  baseLabel: { x: 143, y: 28 },
  fork: { x: 125, y: 96 },
  clients: [{ x: 50, y: 176 }, { x: 125, y: 176 }, { x: 200, y: 176 }],
  clientsLabel: { x: 125, y: 204 },
  apps: { x: 125, y: 288 },
  appsLabel: { x: 125, y: 260 },
  stores: [{ x: 60, y: 372 }, { x: 190, y: 372 }],
  storeLabels: [{ x: 60, y: 396 }, { x: 190, y: 396 }],
  rail: [{ x: 40, y: 470 }, { x: 40, y: 530 }, { x: 40, y: 590 }],
  railLabels: [{ x: 58, y: 470 }, { x: 58, y: 530 }, { x: 58, y: 590 }],
  tools: { x: 58, y: 622 },
};

function Frame({ copy, vertical }: { copy: Copy; vertical: boolean }) {
  const L = vertical ? VERTICAL : HORIZONTAL;
  const edge = (from: string, to: string, d: string, s: CSSProperties, accent = false) => (
    <path key={`${from}>${to}`} d={d} pathLength={1} data-edge="" data-from={from} data-to={to} data-accent={accent ? "" : undefined} style={s} />
  );
  // Horizontal rail labels sit above their nodes (start / center / end); vertical ones to the right (start).
  const railAlign = vertical ? (["start", "start", "start"] as const) : (["start", "center", "end"] as const);
  const label = (key: string, p: Point, s: CSSProperties, align: "start" | "center" | "end", children: ReactNode, extra?: string) => (
    <li key={key} data-align={align} className={extra} style={{ ...at(p, L.w, L.h), ...s }}>
      {children}
    </li>
  );

  return (
    <div className="atlas-diagram__frame" data-orientation={vertical ? "vertical" : "horizontal"}>
      <svg viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden="true">
        <g data-node="" style={stage(0, 0.1)}>
          <circle cx={L.base.x} cy={L.base.y} r={9} className="atlas-diagram__base" />
        </g>
        {edge("base", "fork", line(L.base, L.fork), stage(0.06, 0.2), true)}
        {L.clients.map((c, i) => edge("fork", `client-${i + 1}`, curve(L.fork, c, vertical), stage(0.18 + i * 0.04, 0.34 + i * 0.04), true))}
        {L.clients.map((c, i) => (
          <g key={`client-${i}`} data-node="" style={stage(0.34 + i * 0.03, 0.5)}>
            <circle cx={c.x} cy={c.y} r={5} className="atlas-diagram__client" />
          </g>
        ))}
        <g data-node="" style={stage(0.5, 0.6)}>
          <rect x={L.apps.x - 10} y={L.apps.y - 10} width={20} height={20} rx={4} className="atlas-diagram__apps" />
        </g>
        {edge("apps", "play", curve(L.apps, L.stores[0], vertical), stage(0.58, 0.74))}
        {edge("apps", "apple", curve(L.apps, L.stores[1], vertical), stage(0.62, 0.78))}
        {L.stores.map((p, i) => (
          <g key={`store-${i}`} data-node="" style={stage(0.74 + i * 0.02, 0.82)}>
            <circle cx={p.x} cy={p.y} r={4} className="atlas-diagram__store" />
          </g>
        ))}
        {edge("step-1", "step-2", line(L.rail[0], L.rail[1]), stage(0.8, 0.9))}
        {edge("step-2", "step-3", line(L.rail[1], L.rail[2]), stage(0.9, 0.98))}
        {L.rail.map((p, i) => (
          <g key={`step-${i}`} data-node="" style={stage(0.78 + i * 0.09, 0.82 + i * 0.09)}>
            <circle cx={p.x} cy={p.y} r={4.5} className="atlas-diagram__step" />
          </g>
        ))}
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        {label("base", L.baseLabel, stage(0.04, 0.12), "start", copy.base)}
        {label(
          "clients",
          L.clientsLabel,
          stage(0.44, 0.52),
          vertical ? "center" : "start",
          <>
            {copy.clients.before}
            <span lang="en">{copy.clients.term}</span>
            {copy.clients.after}
          </>,
        )}
        {label("apps", L.appsLabel, stage(0.52, 0.6), vertical ? "center" : "start", copy.apps)}
        {label("play", L.storeLabels[0], stage(0.74, 0.82), vertical ? "center" : "start", <span lang="en">Play Store</span>)}
        {label("apple", L.storeLabels[1], stage(0.76, 0.82), vertical ? "center" : "start", <span lang="en">App Store</span>)}
        {copy.pipeline.map((step, i) =>
          label(`step-${i}`, L.railLabels[i], stage(0.76 + i * 0.08, 0.82 + i * 0.08), railAlign[i], <span lang={i === 0 ? "en" : undefined}>{step}</span>),
        )}
        {label("tools", L.tools, stage(0.94, 1), vertical ? "start" : "center", copy.tools, "atlas-diagram__tools")}
      </ul>
    </div>
  );
}

export function AtlasDiagram({ copy }: { copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="atlas-diagram">
      <Frame copy={copy} vertical={false} />
      <Frame copy={copy} vertical />
    </DiagramFigure>
  );
}
