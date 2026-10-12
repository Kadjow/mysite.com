import { BriefcaseBusiness, Building2, Smartphone } from "lucide-react";

import {
  AtlasCaseCard,
  EarlierExperienceCard,
  ExperienceCard,
} from "@/components/cards/experience-card";
import { CAREER, currentYearMonth, type CareerId } from "@/data/career";
import { formatPeriod } from "@/lib/format-period";
import { CareerMap } from "@/components/diagrams/career-map";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { SiteContent } from "@/i18n";

type ExperienceSectionProps = {
  content: SiteContent;
};

export function ExperienceSection({ content }: ExperienceSectionProps) {
  const { experience } = content;
  const periodOf = (id: CareerId) => {
    const item = CAREER.find((entry) => entry.id === id)!;
    return formatPeriod(item.start, item.end, content.time.months, content.time.present);
  };

  return (
    <SectionWrapper id="experiencia" className="py-14 sm:py-24" seg="career">
      <div className="space-y-8 sm:space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.experience} />
        </Reveal>

        <CareerMap content={content} now={currentYearMonth(new Date())} />

        <div className="grid gap-4 sm:gap-6">
          <Reveal>
            <ExperienceCard
              id="uniguacu"
              icon={Building2}
              experience={experience.current}
              period={periodOf("uniguacu")}
              badge={experience.labels.current}
              wide
            />
          </Reveal>

          <Reveal>
            <AtlasCaseCard
              icon={Smartphone}
              atlas={experience.atlas}
              period={periodOf("atlas")}
              labels={experience.labels}
            />
          </Reveal>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <Reveal className="h-full">
              <ExperienceCard
                id="slingui"
                icon={BriefcaseBusiness}
                experience={experience.slingui}
                period={periodOf("slingui")}
                testimonial={experience.slingui.testimonial}
              />
            </Reveal>
            <Reveal index={1} className="lg:self-start">
              <EarlierExperienceCard
                title={experience.earlier.title}
                description={experience.earlier.description}
                items={[
                  { ...experience.earlier.items.marcondes, id: "marcondes", period: periodOf("marcondes") },
                  { ...experience.earlier.items.gocoffee, id: "gocoffee", period: periodOf("gocoffee") },
                ]}
                takeawayLabel={experience.labels.takeaway}
              />
            </Reveal>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
