import { ArrowUpRight, Flag, Users } from "lucide-react";

import { BeyondCodeCard } from "@/components/cards/beyond-code-card";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { ExternalLinkButton } from "@/components/shared/external-link-button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { SiteContent } from "@/i18n";

type BeyondCodeSectionProps = {
  content: SiteContent;
};

export function BeyondCodeSection({ content }: BeyondCodeSectionProps) {
  const { devpr, scouting } = content.community.items;

  return (
    <SectionWrapper id="alem-do-codigo" className="py-14 sm:py-24">
      <div className="space-y-8 sm:space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.community} />
        </Reveal>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <BeyondCodeCard
              item={devpr}
              current
              icon={Users}
              action={
                <ExternalLinkButton href="https://devpr.org" variant="outline" size="sm">
                  {devpr.linkLabel}
                  <ArrowUpRight />
                </ExternalLinkButton>
              }
            />
          </Reveal>
          <Reveal index={1} className="h-full">
            <BeyondCodeCard item={scouting} icon={Flag} />
          </Reveal>
        </div>
      </div>
    </SectionWrapper>
  );
}
