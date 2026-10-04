import { ArrowRight, MessageCircleMore } from "lucide-react";

import { HeroInstrument } from "@/components/hero/hero-instrument";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { ExternalLinkButton } from "@/components/shared/external-link-button";
import { Badge } from "@/components/ui/badge";
import type { SiteContent } from "@/i18n";

type HeroSectionProps = {
  content: SiteContent;
};

export function HeroSection({ content }: HeroSectionProps) {
  return (
    <SectionWrapper
      id="inicio"
      className="overflow-x-clip py-14 pt-8 sm:py-24 sm:pt-14"
      containerClassName="space-y-10"
    >
      <div className="grid items-center gap-8 sm:gap-10 md:grid-cols-[1fr_0.85fr] lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div className="space-y-5 sm:space-y-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-sm font-semibold text-foreground sm:text-base">
              {content.site.brand.fullName}
            </p>
            <Badge
              variant="outline"
              className="inline-flex max-w-full justify-center rounded-full border-border/70 bg-background/70 px-3 py-1.25 text-center text-[0.62rem] leading-[1.15] whitespace-normal uppercase tracking-[0.18em] text-muted-foreground sm:max-w-none sm:px-4 sm:py-1.5 sm:text-[0.72rem] sm:leading-normal sm:whitespace-nowrap sm:tracking-[0.24em]"
            >
              {content.hero.badge}
            </Badge>
          </div>

          <div className="space-y-4 sm:space-y-5">
            <h1 className="text-balance text-4xl leading-[1.02] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {content.hero.title}
            </h1>
            <p className="max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {content.hero.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ExternalLinkButton
              href="#experiencia"
              variant="default"
              className="w-full px-3.5 sm:w-auto sm:px-5"
            >
              {content.common.actions.viewExperience}
              <ArrowRight />
            </ExternalLinkButton>
            <ExternalLinkButton
              href="#contato"
              variant="outline"
              className="w-full px-3.5 sm:w-auto sm:px-5"
            >
              {content.common.actions.contact}
              <MessageCircleMore />
            </ExternalLinkButton>
          </div>
        </div>

        <HeroInstrument content={content} />
      </div>
    </SectionWrapper>
  );
}
