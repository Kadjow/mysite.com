"use client";

import type { CSSProperties } from "react";

import { Frame as AtlasFrame } from "@/components/diagrams/atlas-diagram";
import { ATLAS_FRAME, CANVAS, SPINE, TIMELINE, proofNodes, storyTimeline } from "@/components/story/story-geometry";
import { currentYearMonth } from "@/data/career";
import type { SiteContent } from "@/i18n";

export type StoryCopy = {
  map: SiteContent["experience"]["map"];
  atlas: SiteContent["experience"]["atlas"]["diagram"];
  pillars: SiteContent["hero"]["instrument"]["pillars"];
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
 * Decorative stage layers (blueprint §5, Hero → Atlas). Loaded only in the story tier; aria-hidden + inert: the text
 * column carries every fact. Pure function of the --sp-* vars: nothing here reads layout or keeps state.
 */
export default function StoryLayers({ copy }: { copy: StoryCopy }) {
  const now = currentYearMonth(new Date());
  const { bars, years } = storyTimeline(now);
  const nodes = proofNodes(now);
  const spine = path(SPINE.flatMap((s, i) => (i === 0 ? [s, s] : [s])));

  return (
    <div className="story-layers" aria-hidden="true" inert>
      <svg viewBox={`0 0 ${CANVAS} ${CANVAS}`}>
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
        {nodes.map((node, i) => (
          <g key={node.proof} className="story-node" data-node={node.pillar} style={vars({ ...path(node.path), "--pp": `var(--sp-proof-${i}, 0)`, "--node-accent": `var(--pillar-${node.pillar})` })}>
            <line className="story-node__lead" x1={-10} y1={0} x2={-96} y2={0} pathLength={1} />
            <circle className="story-node__halo" r={11} />
            <circle className="story-node__dot" r={4} />
          </g>
        ))}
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
    </div>
  );
}
