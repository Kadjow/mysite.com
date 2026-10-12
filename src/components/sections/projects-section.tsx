import { SelectedProjectCard } from "@/components/cards/project-card";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getLabProjects, getSelectedProjects } from "@/data/projects";
import type { SiteContent } from "@/i18n";

type ProjectsSectionProps = {
  content: SiteContent;
};

export function ProjectsSection({ content }: ProjectsSectionProps) {
  const selected = getSelectedProjects(content);
  const labs = getLabProjects(content);
  const { labels, diagrams } = content.projects;
  const byKey = Object.fromEntries(selected.map((project) => [project.key, project])) as Record<
    (typeof selected)[number]["key"],
    (typeof selected)[number]
  >;
  const interlude = [byKey.spark, byKey.pdfTranscribe];

  return (
    <SectionWrapper id="projetos">
      <div className="space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.projects} />
        </Reveal>

        {/* Rhythm: intensity (DevBox) → calm (interlude) → intensity (ClawDex) → Labs. */}
        <div className="projects-flow">
          <Reveal className="projects-flow__feature story-text">
            <SelectedProjectCard project={byKey.devbox} labels={labels} diagrams={diagrams} />
          </Reveal>
          {/* Respiro (blueprint §5): full width, the stage goes quiet. */}
          <div data-seg="interlude" className="projects-flow__interlude">
            {interlude.map((project, index) => (
              <Reveal key={project.key} index={index} className="h-full">
                <SelectedProjectCard project={project} labels={labels} diagrams={diagrams} />
              </Reveal>
            ))}
          </div>
          <Reveal className="projects-flow__feature story-text">
            <SelectedProjectCard project={byKey.clawdex} labels={labels} diagrams={diagrams} />
          </Reveal>
        </div>

        {/* T7 (desmontagem): next to the stage while the ClawDex undraws. */}
        <div data-seg="labs" className="story-text space-y-5">
          <Reveal>
            <div className="space-y-1">
              <h3 className="text-xl font-semibold tracking-tight text-foreground">{labels.labsTitle}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{labels.labsDescription}</p>
            </div>
          </Reveal>
          <ul className="labs-list">
            {labs.map((project, index) => (
              <Reveal as="li" key={project.name} index={index}>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="labs-list__row"
                >
                  <span className="labs-list__name">{project.name}</span>
                  <span className="labs-list__desc">{project.description}</span>
                  <span className="labs-list__link">
                    {labels.github} <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </SectionWrapper>
  );
}
