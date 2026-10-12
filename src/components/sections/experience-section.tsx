import { AtlasCase, AtlasStep, EarlierStep, ExperienceStep } from "@/components/cards/career-step";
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

/**
 * Chronological steps (blueprint §5 T2), then the Atlas case (T3). Same DOM in every tier: the career map is the
 * timeline of mid/static; in the story tier the stage draws it next to the text column.
 */
export function ExperienceSection({ content }: ExperienceSectionProps) {
  const { experience } = content;
  const periodOf = (id: CareerId) => {
    const item = CAREER.find((entry) => entry.id === id)!;
    return formatPeriod(item.start, item.end, content.time.months, content.time.present);
  };

  return (
    <SectionWrapper id="experiencia" className="py-14 sm:py-24">
      <div className="story-text space-y-8 sm:space-y-10">
        <Reveal>
          <div data-seg="career-head">
            <SectionHeading {...content.sections.experience} />
          </div>
        </Reveal>

        <CareerMap content={content} now={currentYearMonth(new Date())} />

        <div className="max-w-3xl space-y-6 pt-2">
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground sm:text-lg">{experience.earlier.title}</p>
            <p className="text-sm leading-6 text-muted-foreground">{experience.earlier.description}</p>
          </div>
          <ol className="space-y-6">
            {(["gocoffee", "marcondes"] as const).map((id) => (
              <EarlierStep key={id} id={id} item={experience.earlier.items[id]} period={periodOf(id)} takeawayLabel={experience.labels.takeaway} />
            ))}
          </ol>
        </div>

        <ol className="max-w-3xl space-y-6">
          <AtlasStep atlas={experience.atlas} period={periodOf("atlas")} />
          <ExperienceStep id="slingui" experience={experience.slingui} period={periodOf("slingui")} testimonial={experience.slingui.testimonial} />
          <ExperienceStep id="uniguacu" experience={experience.current} period={periodOf("uniguacu")} badge={experience.labels.current} />
        </ol>

        <AtlasCase atlas={experience.atlas} labels={experience.labels} />
      </div>
    </SectionWrapper>
  );
}
