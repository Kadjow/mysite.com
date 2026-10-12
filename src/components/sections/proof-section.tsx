import type { CSSProperties } from "react";

import { SectionWrapper } from "@/components/layout/section-wrapper";
import { CountUp } from "@/components/shared/count-up";
import type { SiteContent } from "@/i18n";

type ProofSectionProps = {
  content: SiteContent;
};

// Each proof links to where it is evidenced; the destination is a proper noun (same in every locale).
const proofTargets = {
  publishedApps: { href: "#atlas", destination: "Atlas" },
  whiteLabel: { href: "#atlas", destination: "Atlas" },
  pages: { href: "#uniguacu", destination: "UNIGUAÇU" },
  devbox: { href: "#devbox", destination: "DevBox" },
} satisfies Record<keyof SiteContent["proofs"]["items"], { href: string; destination: string }>;

function ProofValue({ value }: { value: string }) {
  const match = value.match(/^(\d+)(\+)?$/);
  if (!match) return <>{value}</>;
  return (
    <>
      <span aria-hidden="true">
        <CountUp to={Number(match[1])} suffix={match[2] ?? ""} />
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export function ProofSection({ content }: ProofSectionProps) {
  const proofs = Object.entries(proofTargets) as Array<
    [keyof typeof proofTargets, (typeof proofTargets)[keyof typeof proofTargets]]
  >;

  return (
    <SectionWrapper className="py-0 sm:py-0" seg="proofs">
      <ul aria-label={content.proofs.ariaLabel} className="proof-rail" data-reveal="">
        {proofs.map(([key, target], index) => {
          const proof = content.proofs.items[key];
          return (
            <li key={key} style={{ "--i": index } as CSSProperties}>
              <a href={target.href}>
                <span className="proof-rail__value">
                  <ProofValue value={proof.value} />
                </span>
                <span className="proof-rail__label">{proof.label}</span>
                <span className="proof-rail__context">{proof.context}</span>
                <span className="proof-rail__destination" aria-hidden="true">
                  → {target.destination}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </SectionWrapper>
  );
}
