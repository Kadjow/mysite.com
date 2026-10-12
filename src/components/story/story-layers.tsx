"use client";

import type { CSSProperties } from "react";

import { Frame as AtlasFrame } from "@/components/diagrams/atlas-diagram";
import { Frame as ClawdexFrame } from "@/components/diagrams/clawdex-diagram";
import { Frame as DevboxFrame } from "@/components/diagrams/devbox-diagram";
import {
  ATLAS_FRAME,
  CANVAS,
  CLAWDEX_STAGE,
  DEVBOX_STAGE,
  MATRIX,
  MATRIX_COLUMNS,
  MATRIX_ROWS,
  RESPIRO,
  SPINE,
  STRIP,
  TIMELINE,
  matrixDots,
  proofNodes,
  storyTimeline,
} from "@/components/story/story-geometry";
import { currentYearMonth } from "@/data/career";
import { CAPABILITIES, SOURCES, SOURCE_ORDER, hasEvidence } from "@/data/evidence";
import type { SiteContent } from "@/i18n";

export type StoryCopy = {
  map: SiteContent["experience"]["map"];
  atlas: SiteContent["experience"]["atlas"]["diagram"];
  pillars: SiteContent["hero"]["instrument"]["pillars"];
  rows: SiteContent["capabilities"]["labels"]["rows"];
  deepening: string;
  sources: SiteContent["evidenceSources"];
  devbox: SiteContent["projects"]["diagrams"]["devbox"];
  commands: readonly string[];
  clawdex: SiteContent["projects"]["diagrams"]["clawdex"];
};

const vars = (value: Record<string, string | number>) => value as CSSProperties;
const pct = (v: number) => `${(v / CANVAS) * 100}%`;
/** Four-point path as CSS vars (story.css composes them with k1..k3). */
const path = (points: ReadonlyArray<{ x: number; y: number }>) =>
  Object.fromEntries(points.flatMap((p, i) => [[`--x${i}`, +p.x.toFixed(2)], [`--y${i}`, +p.y.toFixed(2)]]));

// Bars backed by a proof grow from the proof node during T2; the others draw when their step reaches the reading line.
// Short or current bars hang their name from the end (like the inline map): it never runs into the next bar's name.
const endAnchored = (bar: { current: boolean; x0: number; x1: number }) => bar.current || bar.x1 - bar.x0 < 60;
const GROWS_WITH_T2 = new Set(["atlas", "uniguacu"]);

/**
 * Decorative stage layers (blueprint §5, Hero → ClawDex). Loaded only in the story tier; aria-hidden + inert: the text
 * column carries every fact. Pure function of the --sp-* vars: nothing here reads layout or keeps state.
 */
export default function StoryLayers({ copy }: { copy: StoryCopy }) {
  const now = currentYearMonth(new Date());
  const { bars, years } = storyTimeline(now);
  const nodes = proofNodes(now);
  const spine = path(SPINE.flatMap((s, i) => (i === 0 ? [s, s] : [s])));
  const dots = matrixDots();
  const emptyCells = MATRIX_ROWS.flatMap((row) =>
    SOURCE_ORDER.filter((col) => !hasEvidence(row, col)).map((col) => `M${MATRIX_COLUMNS[col] - 1.5} ${MATRIX.rowY[row]}a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0`),
  ).join("");
  // T4: the context strip's names slide into the headers of their columns (Go Coffee has no declared evidence: it leaves).
  const stripName: Record<string, { x: number; y: number }> = Object.fromEntries(bars.map((bar) => [bar.id, { x: bar.x0, y: STRIP.laneY[bar.lane] }]));

  const renderNode = (node: (typeof nodes)[number]) => (
    <g
      key={node.proof}
      className="story-node"
      data-node={node.pillar}
      style={vars({
        ...path(node.path),
        "--pp": `var(--sp-proof-${nodes.indexOf(node)}, 0)`,
        "--row-hl": `var(--hl-${node.pillar})`,
        "--node-accent": `var(--pillar-${node.pillar})`,
      })}
    >
      <line className="story-node__lead" x1={-10} y1={0} x2={-96} y2={0} pathLength={1} />
      <circle className="story-node__halo" r={11} />
      <circle className="story-node__dot" r={4} />
    </g>
  );

  return (
    <div className="story-layers" aria-hidden="true" inert>
      {/* Its own <svg>: a display:none group inside an SVG is still restyled on every progress write; a hidden <svg>
          root is not (measured). */}
      <svg className="story-matrix" viewBox={`0 0 ${CANVAS} ${CANVAS}`}>
        {MATRIX_ROWS.map((row) => (
          <line
            key={row}
            className="story-matrix__row"
            data-row={row}
            data-status={CAPABILITIES[row].status}
            x1={MATRIX.lineX[0]}
            x2={MATRIX.lineX[1]}
            y1={MATRIX.rowY[row] - 15}
            y2={MATRIX.rowY[row] - 15}
            style={vars({ "--row-hl": `var(--hl-${row})` })}
          />
        ))}
        {/* Empty cells: one path (37 tiny circles), not 37 elements to restyle per frame. */}
        <path className="story-matrix__cells" d={emptyCells} />
        {dots
          .filter((dot) => !dot.node)
          .map((dot) => (
            <circle
              key={`${dot.capability}:${dot.source}`}
              className="story-matrix__dot"
              data-row={dot.capability}
              data-col={dot.source}
              data-kind={SOURCES[dot.source].kind}
              cx={dot.x}
              cy={dot.y}
              r={4}
              style={vars({
                "--row-hl": `var(--hl-${dot.capability})`,
                "--row-accent": "pillar" in CAPABILITIES[dot.capability] ? `var(--pillar-${dot.capability})` : "var(--foreground)",
                "--fx": +(dot.from.x - dot.x).toFixed(2),
                "--fy": +(dot.from.y - dot.y).toFixed(2),
              })}
            />
          ))}
      </svg>
      {/* Spine, bars and the proof nodes that stop at the matrix: the whole <svg> leaves rendering after T5. */}
      <svg className="story-graph" viewBox={`0 0 ${CANVAS} ${CANVAS}`}>
        <line
          className="story-spine"
          x1={0}
          y1={-SPINE[0].length / 2}
          x2={0}
          y2={SPINE[0].length / 2}
          pathLength={1}
          style={vars({ ...spine, "--len0": SPINE[0].length, "--len1": SPINE[1].length })}
        />
        {bars.map((bar) => (
          <rect
            key={bar.id}
            className="story-bar"
            data-bar={bar.id}
            data-kind={bar.kind}
            data-current={bar.current ? "" : undefined}
            x={bar.x0}
            y={bar.y - TIMELINE.barH / 2}
            width={bar.x1 - bar.x0}
            height={TIMELINE.barH}
            rx={3}
            style={vars({
              "--step": `var(--sp-${bar.id}, 0)`,
              "--grow": GROWS_WITH_T2.has(bar.id) ? "var(--k2b)" : `clamp(0, var(--sp-${bar.id}, 0) / 0.3, 1)`,
              "--tx": +(bar.to.x - bar.x0).toFixed(2),
              "--ty": +(bar.to.y - bar.y).toFixed(2),
              "--tsx": +bar.to.sx.toFixed(4),
              "--tsy": +bar.to.sy.toFixed(4),
            })}
          />
        ))}
        {nodes.filter((node) => node.pillar !== "ai").map(renderNode)}
      </svg>

      <ul className="story-labels story-node-labels">
        {nodes.map((node) => (
          <li key={node.proof} style={vars(path(node.path))}>
            {copy.pillars[node.pillar].label}
          </li>
        ))}
      </ul>
      <ol className="story-labels story-years">
        {years.map((year) => (
          <li key={year.year} style={{ left: pct(year.x), top: pct(TIMELINE.axisY + 16) }}>
            {year.year}
          </li>
        ))}
        <li data-align="end" style={{ left: pct(TIMELINE.right), top: pct(TIMELINE.axisY + 16) }}>
          {copy.map.now}
        </li>
      </ol>
      <ul className="story-labels story-bar-labels">
        {bars.map((bar) => (
          <li
            key={bar.id}
            data-bar={bar.id}
            data-side={bar.lane === 0 ? "above" : "below"}
            data-align={endAnchored(bar) ? "end" : undefined}
            style={vars({
              left: pct(endAnchored(bar) ? bar.x1 : bar.x0),
              top: pct(bar.y + (bar.lane === 0 ? -1 : 1) * (TIMELINE.barH / 2 + 3)),
              "--grow": GROWS_WITH_T2.has(bar.id) ? "var(--k2b)" : `clamp(0, var(--sp-${bar.id}, 0) / 0.3, 1)`,
            })}
          >
            {copy.map.names[bar.id]}
          </li>
        ))}
      </ul>

      <div className="story-atlas diagram atlas-diagram" style={{ top: pct(ATLAS_FRAME.top) }}>
        <div className="diagram-canvas">
          <AtlasFrame copy={copy.atlas} vertical={false} />
        </div>
      </div>

      <ul className="story-labels story-matrix-rows">
        {MATRIX_ROWS.map((row) => (
          <li
            key={row}
            data-row={row}
            data-status={CAPABILITIES[row].status}
            style={vars({ left: pct(MATRIX.labelX), top: pct(MATRIX.rowY[row]), "--row-hl": `var(--hl-${row})` })}
          >
            {copy.rows[row]}
            {CAPABILITIES[row].status === "deepening" ? <span>{copy.deepening}</span> : null}
          </li>
        ))}
      </ul>
      <ul className="story-labels story-matrix-cols">
        {SOURCE_ORDER.map((col) => {
          const from = stripName[col] ?? { x: MATRIX_COLUMNS[col], y: MATRIX.headerY };
          return (
            <li
              key={col}
              data-col={col}
              data-kind={SOURCES[col].kind}
              style={vars({
                left: pct(MATRIX_COLUMNS[col]),
                top: pct(MATRIX.headerY),
                "--fx": +(from.x - MATRIX_COLUMNS[col]).toFixed(2),
                "--fy": +(from.y - MATRIX.headerY).toFixed(2),
              })}
            >
              {copy.sources[col].short}
            </li>
          );
        })}
      </ul>

      <div className="story-devbox diagram devbox-diagram" style={vars({ "--ox": pct(RESPIRO.x), "--oy": pct(RESPIRO.y) })}>
        <div className="diagram-canvas">
          <DevboxFrame commands={copy.commands} copy={copy.devbox} layout={DEVBOX_STAGE} />
        </div>
      </div>

      <div className="story-clawdex diagram clawdex-diagram">
        <div className="diagram-canvas">
          <ClawdexFrame copy={copy.clawdex} layout={CLAWDEX_STAGE} />
        </div>
      </div>

      {/* The DevBox node travels on: rail playhead (T5), the point that remains, the agent's seed (T6). Above the figures. */}
      <svg className="story-devbox-node" viewBox={`0 0 ${CANVAS} ${CANVAS}`}>
        {nodes.filter((node) => node.pillar === "ai").map(renderNode)}
      </svg>
    </div>
  );
}
