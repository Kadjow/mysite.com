import type { CSSProperties } from "react";

import { CAPABILITIES, SOURCE_ORDER, hasEvidence, targetOf, type CapabilityId } from "@/data/evidence";
import type { SiteContent } from "@/i18n";

const ROWS = Object.keys(CAPABILITIES) as CapabilityId[];

// Column highlight without JS. A column is lit when its header is hovered or holds focus; one static rule per
// column (ids come from our own data, never from user input). Explicit selector lists, no :is().
const hoverRules = SOURCE_ORDER.map(
  (id) => `.evidence-matrix:has(th[data-col="${id}"]:hover) td[data-col="${id}"]`,
).join(",\n");
const focusRules = SOURCE_ORDER.map(
  (id) => `.evidence-matrix:has(th[data-col="${id}"]:focus-within) td[data-col="${id}"]`,
).join(",\n");
const columnCss = `@media (hover: hover) and (pointer: fine) {\n${hoverRules} { --col-active: 1; }\n}\n${focusRules} { --col-active: 1; }`;

/**
 * Evidence matrix (md+): a real <table>, rendered as a grid of dots. A dot = the relation exists in
 * src/data/evidence.ts. Below md the same data is shown as tags inside each capability card (CSS switch only).
 */
export function EvidenceMatrix({ content }: { content: SiteContent }) {
  const { labels } = content.capabilities;
  const titleOf = (id: CapabilityId) => (id === "ai" ? content.capabilities.deepening.title : content.capabilities.items[id].title);

  return (
    <div className="evidence-matrix-wrap" data-reveal="">
      <style href="evidence-matrix-columns" precedence="default">
        {columnCss}
      </style>
      <table className="evidence-matrix">
        <caption className="sr-only">{labels.matrixCaption}</caption>
        <thead>
          <tr>
            <td />
            {SOURCE_ORDER.map((id) => {
              const target = targetOf(id);
              const name = content.evidenceSources[id].short;
              return (
                <th key={id} scope="col" data-col={id}>
                  {target ? <a href={target}>{name}</a> : <span>{name}</span>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, r) => {
            const meta = CAPABILITIES[row];
            const accent = "pillar" in meta ? `var(--pillar-${meta.pillar})` : "var(--foreground)";
            return (
              <tr key={row} data-row={row} data-status={meta.status} style={{ "--row-accent": accent, "--i": r } as CSSProperties}>
                <th scope="row">
                  {titleOf(row)}
                  {meta.status === "deepening" ? <span className="evidence-matrix__tag">{labels.deepening}</span> : null}
                </th>
                {SOURCE_ORDER.map((col) => {
                  const yes = hasEvidence(row, col);
                  return (
                    <td key={col} data-col={col} data-yes={yes ? "" : undefined}>
                      <span className="evidence-matrix__dot" aria-hidden="true" />
                      <span className="sr-only">{yes ? labels.hasEvidence : labels.noEvidence}</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
