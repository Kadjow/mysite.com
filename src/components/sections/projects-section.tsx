import { LabProjectCard, SelectedProjectCard } from "@/components/cards/project-card";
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
  const { labels } = content.projects;

  return (
    <SectionWrapper id="projetos">
      <div className="space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.projects} />
        </Reveal>

        <div className="grid gap-5 sm:gap-6 lg:grid-cols-2">
          {selected.map((project, index) => (
            <Reveal key={project.key} delay={0.05 * (index % 2)} className="h-full">
              <SelectedProjectCard project={project} labels={labels} />
            </Reveal>
          ))}
        </div>

        <div className="space-y-5">
          <Reveal>
            <div className="space-y-1">
              <h3 className="text-xl font-semibold tracking-tight text-foreground">
                {labels.labsTitle}
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">{labels.labsDescription}</p>
            </div>
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {labs.map((project, index) => (
              <li key={project.name}>
                <Reveal delay={0.04 * index} className="h-full">
                  <LabProjectCard project={project} githubLabel={labels.github} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionWrapper>
  );
}
