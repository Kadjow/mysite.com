import type { ReactNode } from "react";
import { ArrowUpRight, FolderGit2 } from "lucide-react";

import { ClawdexDiagram } from "@/components/diagrams/clawdex-diagram";
import { DevboxDiagram } from "@/components/diagrams/devbox-diagram";
import { ExternalLinkButton } from "@/components/shared/external-link-button";
import { TagList } from "@/components/shared/tag-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SelectedProject } from "@/data/projects";
import type { SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

type ProjectLabels = SiteContent["projects"]["labels"];

const labelClassName =
  "text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground";

function Block({ label, seg, children }: { label: string; seg?: string; children: ReactNode }) {
  return (
    <div data-seg={seg} className="space-y-1.5">
      <p className={labelClassName}>{label}</p>
      <div className="text-sm leading-6 text-foreground/88">{children}</div>
    </div>
  );
}

type SelectedProjectCardProps = {
  project: SelectedProject;
  labels: ProjectLabels;
  diagrams: SiteContent["projects"]["diagrams"];
};

// Story segments (blueprint §5 T5/T6): the featured projects drive the stage step by step. ClawDex's decisions are, in
// order, reads ≠ mutations · preview → explicit confirmation → execution (the hold) · the agent does not replace the PO
// (the human step).
const CLAWDEX_DECISION_SEGS = ["clawdex-split", "clawdex-hold", "clawdex-human"];

export function SelectedProjectCard({ project, labels, diagrams }: SelectedProjectCardProps) {
  const { featured } = project;
  const seg = (part: string) => (featured ? `${project.key}-${part}` : undefined);

  return (
    <Card
      id={project.key}
      className={cn(
        "surface-card relative h-full overflow-hidden rounded-[2rem] py-0",
        featured && "story-plain",
        // The accent now lives in the diagram (DevBox cyan, ClawDex violet): no tone gradient behind the card.
        !featured && "shadow-none backdrop-blur-none",
      )}
    >

      <CardContent
        className={cn(
          "relative flex h-full flex-col gap-5",
          featured ? "px-5 py-6 sm:px-7 sm:py-7" : "px-5 py-5 sm:px-6 sm:py-6",
        )}
      >
        <div data-seg={seg("head")} className="space-y-3">
          <Badge
            variant="outline"
            className="h-auto max-w-full rounded-full border-border/80 bg-background/70 px-3 py-1 text-left text-[0.68rem] whitespace-normal uppercase tracking-[0.16em] text-muted-foreground dark:border-white/10 dark:bg-white/[0.06]"
          >
            {project.meta}
          </Badge>
          <h3
            className={cn(
              "font-semibold tracking-tight text-balance text-foreground",
              featured ? "text-2xl sm:text-[1.75rem]" : "text-xl",
            )}
          >
            {project.name}
          </h3>
          <p className="text-sm leading-6 text-muted-foreground sm:text-[0.95rem]">
            {project.summary}
          </p>
        </div>

        {project.key === "devbox" && project.commands ? (
          <DevboxDiagram commands={project.commands} copy={diagrams.devbox} />
        ) : null}
        {project.key === "clawdex" ? <ClawdexDiagram copy={diagrams.clawdex} /> : null}

        <div className="grid gap-4">
          {project.problem ? <Block label={labels.problem} seg={seg("problem")}>{project.problem}</Block> : null}
          {/* The commands live in the diagram (and its caption): no chips here (blueprint §8). */}
          {project.built ? <Block label={labels.built} seg={seg("built")}><p>{project.built}</p></Block> : null}
          {project.myPart ? <Block label={labels.myPart}>{project.myPart}</Block> : null}
          {project.team ? <Block label={labels.team}>{project.team}</Block> : null}
          {project.decisions ? (
            <div data-seg={project.key === "devbox" ? seg("decisions") : undefined} className="project-decisions space-y-2 rounded-[1.35rem] border border-border/70 bg-background/70 px-4 py-3.5 dark:border-white/10 dark:bg-white/[0.045]">
              <p className={labelClassName}>{labels.decisions}</p>
              <ul className="grid gap-1.5 text-sm leading-6 text-foreground/88">
                {project.decisions.map((decision, index) => (
                  <li key={decision} data-seg={project.key === "clawdex" ? CLAWDEX_DECISION_SEGS[index] : undefined} className="flex gap-2.5">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{decision}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {project.learning ? (
            <Block label={labels.learning} seg={project.key === "clawdex" ? seg("execute") : undefined}>
              <p className="display-title text-base text-foreground">“{project.learning}”</p>
            </Block>
          ) : null}
          {project.status ? <Block label={labels.status} seg={seg("status")}>{project.status}</Block> : null}
        </div>

        <div className="mt-auto space-y-4 pt-1">
          <TagList items={project.tags} />
          {project.repoUrl || project.demoUrl ? (
            <div className="flex flex-wrap gap-3">
              {project.demoUrl ? (
                <ExternalLinkButton href={project.demoUrl} variant="default" size="default">
                  {labels.demo}
                  <ArrowUpRight />
                </ExternalLinkButton>
              ) : null}
              {project.repoUrl ? (
                <ExternalLinkButton href={project.repoUrl} variant="outline" size="default">
                  {labels.github}
                  <FolderGit2 />
                </ExternalLinkButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
