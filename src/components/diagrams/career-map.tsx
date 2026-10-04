import type { CSSProperties } from "react";

import { CAREER, monthIndex, type YearMonth } from "@/data/career";
import type { SiteContent } from "@/i18n";
import { formatPeriod } from "@/lib/format-period";
import { packLanes } from "@/lib/pack-lanes";

type CareerMapProps = { content: SiteContent; now: YearMonth };

const AXIS_START: YearMonth = "2022-01";

/**
 * Career timeline. One DOM for every width: a horizontal gantt (md+) or a vertical axis with lanes as
 * columns (base), switched by CSS only. Every bar is a link to its card; bars that are too short for their
 * text hang the label outside the bar (see sections.css), so interactive text never truncates or disappears.
 */
export function CareerMap({ content, now }: CareerMapProps) {
  const { map } = content.experience;
  const { time } = content;
  const { lanes, laneCount } = packLanes(CAREER, now);
  const axisStart = monthIndex(AXIS_START);
  const months = monthIndex(now) + 1 - axisStart;
  const years = Array.from({ length: Number(now.slice(0, 4)) - 2022 + 1 }, (_, i) => 2022 + i);
  // Draw/stagger order = start date.
  const order = [...lanes].sort((a, b) => monthIndex(a.start) - monthIndex(b.start)).map((item) => item.id);

  return (
    <figure className="career-map" data-reveal="" style={{ "--lanes": laneCount, "--months": months } as CSSProperties}>
      <div className="career-map__plot">
        <ol className="career-map__years" aria-hidden="true">
          {years.map((year) => (
            <li key={year} style={{ "--at": (monthIndex(`${year}-01` as YearMonth) - axisStart) / months } as CSSProperties}>
              <span>{year}</span>
            </li>
          ))}
          <li className="career-map__now" style={{ "--at": 1 } as CSSProperties}>
            <span>{map.now}</span>
          </li>
        </ol>
        <ul className="career-map__bars">
          {lanes.map((item) => {
            const start = (monthIndex(item.start) - axisStart) / months;
            const length = (monthIndex(item.end ?? now) + 1 - monthIndex(item.start)) / months;
            return (
              <li
                key={item.id}
                data-kind={item.kind}
                data-current={item.end === null ? "" : undefined}
                data-label={item.lane === 0 ? "above" : "below"}
                data-anchor={item.end === null ? "end" : "start"}
                style={{ "--start": start, "--len": length, "--lane": item.lane, "--i": order.indexOf(item.id) } as CSSProperties}
              >
                <a href={item.target}>
                  <span className="career-map__text">
                    <span className="career-map__name">{map.names[item.id]}</span>
                    <span className="career-map__period">{formatPeriod(item.start, item.end, time.months, time.present)}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <div className="career-map__sweep" aria-hidden="true">
          <span />
        </div>
      </div>
      <figcaption className="career-map__legend">
        <span className="sr-only">{map.caption}</span>
        <span data-kind="engineering">{map.legendEngineering}</span>
        <span data-kind="operations">{map.legendOperations}</span>
      </figcaption>
    </figure>
  );
}
