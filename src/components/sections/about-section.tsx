import Image from "next/image";

import profileImage from "@/assets/images/profile/diogo-gulhak.webp";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { SiteContent } from "@/i18n";

type AboutSectionProps = {
  content: SiteContent;
};

export function AboutSection({ content }: AboutSectionProps) {
  const { about } = content;

  return (
    <SectionWrapper id="sobre">
      <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <Reveal className="space-y-6">
          <SectionHeading {...content.sections.about} />
          <div className="max-w-2xl space-y-4 text-base leading-7 text-foreground/88 sm:leading-8">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>

        <Reveal index={1} className="about-aside">
          {/* The photo folded into its mask in T1; it comes back here, its crop drawn by two thin lines (blueprint §5).
              Decorative: the Hero carries the described photo. */}
          <figure className="about-photo" data-reveal="">
            <Image src={profileImage} alt="" sizes="(min-width: 1024px) 12rem, 9rem" className="about-photo__img" />
            <svg className="about-photo__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 42 V0 H58" pathLength={1} />
              <path d="M100 58 V100 H42" pathLength={1} />
            </svg>
          </figure>
          <p className="display-title text-2xl leading-[1.35] text-foreground sm:text-3xl">“{about.quote}”</p>
          <div className="about-spec">
            <p className="about-spec__title">{about.factsTitle}</p>
            <dl>
              {about.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </SectionWrapper>
  );
}
