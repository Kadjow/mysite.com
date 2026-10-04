import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Card, CardContent } from "@/components/ui/card";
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

        <Reveal delay={0.06}>
          <Card className="surface-card rounded-[2rem] py-0">
            <CardContent className="space-y-6 px-6 pt-6 pb-7 sm:px-7 sm:pt-7 sm:pb-8">
              <p className="display-title text-2xl leading-[1.35] text-foreground sm:text-3xl">
                “{about.quote}”
              </p>

              <div className="space-y-3">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {about.factsTitle}
                </p>
                <dl className="divide-y divide-border/70 rounded-[1.4rem] border border-border/70 bg-background/60">
                  {about.facts.map((fact) => (
                    <div key={fact.label} className="space-y-1 px-4 py-3">
                      <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {fact.label}
                      </dt>
                      <dd className="text-sm leading-6 text-foreground">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </SectionWrapper>
  );
}
