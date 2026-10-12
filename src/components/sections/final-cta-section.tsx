import {
  FolderGit2,
  Link2,
  Mail,
  MessageCircleMore,
  type LucideIcon,
} from "lucide-react";

import { CycleArc } from "@/components/diagrams/cycle-arc";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { ExternalLinkButton } from "@/components/shared/external-link-button";
import { Reveal } from "@/components/shared/reveal";
import { getSocialLinks } from "@/data/social-links";
import type { SiteContent } from "@/i18n";

type FinalCtaSectionProps = {
  content: SiteContent;
};

const iconMap = {
  github: FolderGit2,
  linkedin: Link2,
  email: Mail,
  whatsapp: MessageCircleMore,
} satisfies Record<ReturnType<typeof getSocialLinks>[number]["icon"], LucideIcon>;

export function FinalCtaSection({ content }: FinalCtaSectionProps) {
  const socialLinks = getSocialLinks(content);

  return (
    <SectionWrapper id="contato" className="pb-20 sm:pb-24">
      <Reveal>
        <div className="cta-card surface-card mesh-border relative overflow-hidden rounded-[2.4rem] border border-transparent px-6 py-8 sm:px-8 sm:py-10 lg:px-12">
          <CycleArc phases={content.hero.instrument.phases} />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl space-y-5">
              <p className="eyebrow">{content.sections.finalCta.eyebrow}</p>
              <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {content.sections.finalCta.title}
              </h2>
              <p className="text-pretty text-base leading-8 text-muted-foreground sm:text-lg">
                {content.sections.finalCta.description}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              {socialLinks.map((link) => {
                const Icon = iconMap[link.icon];

                return (
                  <ExternalLinkButton
                    key={link.label}
                    href={link.href}
                    variant={link.icon === "linkedin" ? "default" : "outline"}
                  >
                    {link.label}
                    <Icon />
                  </ExternalLinkButton>
                );
              })}
            </div>
          </div>
        </div>
      </Reveal>
    </SectionWrapper>
  );
}
