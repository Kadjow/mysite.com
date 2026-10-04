import { MetricCard } from "@/components/cards/metric-card";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import type { SiteContent } from "@/i18n";

type ProofSectionProps = {
  content: SiteContent;
};

const proofTargets = {
  publishedApps: "#atlas",
  whiteLabel: "#atlas",
  pages: "#uniguacu",
  devbox: "#devbox",
} satisfies Record<keyof SiteContent["proofs"]["items"], string>;

export function ProofSection({ content }: ProofSectionProps) {
  const proofs = Object.entries(proofTargets) as Array<
    [keyof typeof proofTargets, string]
  >;

  return (
    <SectionWrapper className="py-0 sm:py-0">
      <ul
        aria-label={content.proofs.ariaLabel}
        className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4"
      >
        {proofs.map(([key, href], index) => {
          const proof = content.proofs.items[key];

          return (
            <li key={key}>
              <Reveal delay={0.06 * index} className="h-full">
                <a
                  href={href}
                  className="block h-full rounded-[1.75rem] transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none"
                >
                  <MetricCard
                    value={proof.value}
                    label={proof.label}
                    description={proof.context}
                  />
                </a>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </SectionWrapper>
  );
}
