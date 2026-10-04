import Image from "next/image";
import type { CSSProperties } from "react";

import profileImage from "@/assets/images/profile/diogo-gulhak.webp";
import {
  GEOMETRY,
  PHASES,
  PILLARS,
  arcPath,
  buildTicks,
  closurePath,
  polar,
  toPercent,
} from "@/components/hero/instrument-geometry";
import { InstrumentStage } from "@/components/hero/instrument-stage";
import { MotionToggle } from "@/components/motion/motion-toggle";
import type { SiteContent } from "@/i18n";

const { viewBox: V, center: C, radius: R } = GEOMETRY;
const VIEW = `0 0 ${V} ${V}`;
const TICKS = buildTicks();
const tickLine = (angle: number, innerRadius: number) => {
  const outer = polar(angle, R.gradOuter);
  const inner = polar(angle, innerRadius);
  return { x1: outer.x, y1: outer.y, x2: inner.x, y2: inner.y };
};
const vars = (value: Record<string, string | number>) => value as CSSProperties;

type HeroInstrumentProps = { content: SiteContent };

export function HeroInstrument({ content }: HeroInstrumentProps) {
  const copy = content.hero.instrument;

  return (
    <figure className="hero-instrument" aria-labelledby="instrument-caption">
      <InstrumentStage>
        {/* The square is the positioning context for floating pillar labels (md+); on mobile the
            pillar list flows below the dial inside it as chips. */}
        <div className="instrument-square">
          <div className="instrument-body">
            <div className="instrument-layer instrument-dots" aria-hidden="true" />

            <div className="instrument-rotor">
              <div className="instrument-layer" data-layer="graduation" data-ambient-loop="">
                <svg viewBox={VIEW} aria-hidden="true">
                  {TICKS.map((tick, i) =>
                    tick.major ? null : (
                      <line key={tick.angle} {...tickLine(tick.angle, R.gradMinorInner)} data-fine={tick.fine ? "" : undefined} style={vars({ "--i": i })} />
                    ),
                  )}
                </svg>
              </div>

              <div className="instrument-layer" data-layer="phases">
                <svg viewBox={VIEW} aria-hidden="true">
                  {PHASES.map((phase, i) => (
                    <path
                      key={phase.id}
                      d={arcPath(R.phase, phase.startDeg, phase.endDeg)}
                      pathLength={1}
                      data-phase={phase.id}
                      style={vars({ "--phase-index": i })}
                    />
                  ))}
                  {PHASES.map((phase, i) => (
                    <path
                      key={`glow-${phase.id}`}
                      d={arcPath(R.phase, phase.startDeg, phase.endDeg)}
                      data-phase-glow={phase.id}
                      data-ambient-loop=""
                      style={vars({ "--phase-index": i })}
                    />
                  ))}
                  <path d={closurePath()} pathLength={1} data-closure="" />
                  {/* Real phase boundaries: fixed, never part of the rotating graduation. */}
                  {TICKS.filter((tick) => tick.major).map((tick) => (
                    <line key={tick.angle} {...tickLine(tick.angle, R.gradMajorInner)} data-major="" />
                  ))}
                </svg>
              </div>

              <div className="instrument-layer" data-layer="playhead" data-ambient-loop="">
                <svg viewBox={VIEW} aria-hidden="true">
                  <circle cx={C} cy={C - R.phase} r={4.5} />
                </svg>
              </div>
            </div>

            <div className="instrument-layer" data-layer="pillars">
              <svg viewBox={VIEW} aria-hidden="true">
                {PILLARS.map((pillar, i) => {
                  const node = polar(pillar.angleDeg, R.pillar);
                  const edge = polar(pillar.angleDeg, R.photo + 2);
                  return (
                    <g
                      key={pillar.id}
                      data-node={pillar.id}
                      style={vars({ "--pillar-index": i, "--node-accent": `var(--pillar-${pillar.id})` })}
                    >
                      <line x1={node.x} y1={node.y} x2={edge.x} y2={edge.y} pathLength={1} data-connect="" />
                      <circle cx={node.x} cy={node.y} r={11} data-halo="" data-ambient-loop="" />
                      <circle cx={node.x} cy={node.y} r={4} data-dot="" />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="instrument-photo">
              <Image
                src={profileImage}
                alt={content.hero.profilePhotoAlt}
                preload
                sizes="(min-width: 1024px) 19rem, (min-width: 768px) 12.5rem, 47vw"
                className="size-full object-cover object-[82%_center]"
              />
            </div>

            <ol className="instrument-phase-labels" aria-hidden="true">
              {PHASES.map((phase, i) => {
                const pos = toPercent(polar(phase.midDeg, R.phaseLabel));
                return (
                  <li
                    key={phase.id}
                    data-phase-label={phase.id}
                    lang={phase.id === "build" || phase.id === "release" ? "en" : undefined}
                    style={vars({ left: `${pos.x}%`, top: `${pos.y}%`, "--phase-index": i })}
                  >
                    <span data-ambient-loop="">{copy.phases[phase.id]}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          <ul className="instrument-pillars">
            {PILLARS.map((pillar, i) => {
              const pos = toPercent(polar(pillar.angleDeg, R.pillar));
              return (
                <li
                  key={pillar.id}
                  data-pillar={pillar.id}
                  // Nodes on the left flank put their floating label outside, away from the photo;
                  // nodes near the top/bottom keep it on the right (clear of the phase labels).
                  data-side={pos.x < 30 ? "start" : "end"}
                  style={vars({
                    "--x": `${pos.x}%`,
                    "--y": `${pos.y}%`,
                    "--pillar-index": i,
                    "--node-accent": `var(--pillar-${pillar.id})`,
                  })}
                >
                  <a href={pillar.target}>
                    <span>{copy.pillars[pillar.id].label}</span>
                    <span className="sr-only"> — {copy.pillars[pillar.id].destination}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <MotionToggle copy={copy.motion} />

        <svg className="instrument-handoff" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 1 0 L 1 100" pathLength={1} />
        </svg>
      </InstrumentStage>
      <figcaption id="instrument-caption" className="sr-only">
        {copy.caption}
      </figcaption>
    </figure>
  );
}
