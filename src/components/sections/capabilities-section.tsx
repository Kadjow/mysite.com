import {
  Boxes,
  BriefcaseBusiness,
  Globe,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { CapabilityCard } from "@/components/cards/capability-card";
import { EvidenceMatrix } from "@/components/sections/evidence-matrix";
import { EVIDENCE, targetOf, type CapabilityId } from "@/data/evidence";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { SiteContent } from "@/i18n";

type CapabilitiesSectionProps = {
  content: SiteContent;
};

const iconMap = {
  web: Globe,
  mobile: Smartphone,
  product: BriefcaseBusiness,
  architecture: Boxes,
} satisfies Record<keyof SiteContent["capabilities"]["items"], LucideIcon>;

export function CapabilitiesSection({ content }: CapabilitiesSectionProps) {
  const { capabilities } = content;
  const keys = Object.keys(iconMap) as Array<keyof typeof iconMap>;
  const evidenceOf = (id: CapabilityId) =>
    EVIDENCE[id].map((source) => ({
      id: source,
      name: content.evidenceSources[source].name,
      target: targetOf(source),
    }));

  return (
    <SectionWrapper id="capacidades" seg="capabilities">
      <div className="space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.capabilities} />
        </Reveal>

        <EvidenceMatrix content={content} />

        <div className="grid gap-6 md:grid-cols-2">
          {keys.map((key, index) => (
            <Reveal key={key} index={index} className="h-full">
              <CapabilityCard
                capability={capabilities.items[key]}
                evidence={evidenceOf(key)}
                icon={iconMap[key]}
                id={key === "product" ? "capacidades-product" : undefined}
                evidenceLabel={capabilities.labels.evidence}
              />
            </Reveal>
          ))}
          <Reveal className="md:col-span-2">
            <CapabilityCard
              capability={capabilities.deepening}
              evidence={evidenceOf("ai")}
              icon={Sparkles}
              evidenceLabel={capabilities.labels.evidence}
              deepeningLabel={capabilities.labels.deepening}
            />
          </Reveal>
        </div>
      </div>
    </SectionWrapper>
  );
}
