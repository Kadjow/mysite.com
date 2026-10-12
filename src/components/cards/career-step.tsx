import type { ReactNode } from "react";
import { Quote } from "lucide-react";

import { AtlasDiagram } from "@/components/diagrams/atlas-diagram";
import { Badge } from "@/components/ui/badge";
import type { EarlierExperienceCopy, ExperienceCopy, SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

// Career steps (blueprint §5 T2, §8): text only, no card chrome. In the story tier the stage draws the timeline next to
// them; in mid/static the career map above does. Each step is a story segment (`data-seg` = its anchor).

type ExperienceLabels = SiteContent["experience"]["labels"];

const labelClassName = "text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:text-[0.72rem] sm:tracking-[0.18em]";

function BulletList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-2 text-sm leading-6 text-foreground/88 sm:leading-7", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 sm:gap-3">
          <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Stack({ items }: { items: string[] }) {
  return <p className="font-mono text-[0.7rem] leading-5 tracking-[0.04em] text-muted-foreground">{items.join(" · ")}</p>;
}

type StepProps = {
  id?: string;
  seg: string;
  role: string;
  meta: string;
  badge?: string;
  children: ReactNode;
};

function Step({ id, seg, role, meta, badge, children }: StepProps) {
  return (
    <li id={id} data-seg={seg} className="career-step space-y-3 border-t border-border/70 pt-6 sm:space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground sm:text-lg">{role}</h3>
          <p className="text-[0.8125rem] leading-5 text-muted-foreground sm:text-sm">{meta}</p>
        </div>
        {badge ? (
          <Badge
            variant="outline"
            className="rounded-full border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[0.65rem] uppercase tracking-[0.14em] text-foreground/80 sm:text-[0.7rem]"
          >
            {badge}
          </Badge>
        ) : null}
      </div>
      {children}
    </li>
  );
}

export function ExperienceStep({
  id,
  experience,
  period,
  badge,
  testimonial,
}: {
  id: string;
  experience: ExperienceCopy;
  period: string;
  badge?: string;
  testimonial?: SiteContent["experience"]["slingui"]["testimonial"];
}) {
  return (
    <Step id={id} seg={id} role={experience.role} meta={`${experience.company} · ${period} · ${experience.location}`} badge={badge}>
      <p className="text-sm leading-6 text-muted-foreground sm:leading-7">{experience.summary}</p>
      <BulletList items={experience.highlights} />
      {testimonial ? (
        <figure className="border-l-2 border-accent/50 pl-4">
          <Quote className="size-4 text-accent" aria-hidden="true" />
          <blockquote className="mt-2 text-sm leading-6 text-foreground/88 italic">“{testimonial.quote}”</blockquote>
          <figcaption className="mt-2 text-xs leading-5 text-muted-foreground">
            <span className="font-semibold text-foreground">{testimonial.author}</span>
            {" · "}
            {testimonial.authorTitle}
          </figcaption>
        </figure>
      ) : null}
      <Stack items={experience.stack} />
    </Step>
  );
}

export function EarlierStep({ id, item, period, takeawayLabel }: { id: string; item: EarlierExperienceCopy; period: string; takeawayLabel: string }) {
  return (
    <Step id={id} seg={id} role={item.role} meta={`${item.company} · ${period}`}>
      <p className="text-sm leading-6 text-muted-foreground">{item.summary}</p>
      <p className="text-sm leading-6 text-foreground/88">
        <span className="font-semibold">{takeawayLabel}: </span>
        {item.takeaway}
      </p>
    </Step>
  );
}

type AtlasCopy = SiteContent["experience"]["atlas"];

/** Atlas in the timeline: who, when, where and the context. The case below carries the rest. */
export function AtlasStep({ atlas, period }: { atlas: AtlasCopy; period: string }) {
  return (
    <Step seg="atlas" role={atlas.role} meta={`${atlas.company} · ${period} · ${atlas.location}`}>
      <p className="text-sm leading-6 text-muted-foreground sm:leading-7">{atlas.context}</p>
    </Step>
  );
}

/**
 * The Atlas case (T3). The figure is the inline diagram of the mid/static tiers; in the story tier the stage draws it
 * and only its caption stays (sr-only). No "results" block: the proofs, the diagram and its caption already say it.
 */
export function AtlasCase({ atlas, labels }: { atlas: AtlasCopy; labels: ExperienceLabels }) {
  return (
    <section id="atlas" data-seg="atlas-case" aria-labelledby="atlas-case-title" className="atlas-case max-w-3xl space-y-6 border-t border-border/70 pt-8">
      <h3 id="atlas-case-title" className={labelClassName}>
        {labels.case} · {atlas.company}
      </h3>
      <AtlasDiagram copy={atlas.diagram} />
      <div className="space-y-3">
        <p className={labelClassName}>{labels.challenges}</p>
        <BulletList items={atlas.challenges} />
      </div>
      <div className="space-y-3">
        <p className={labelClassName}>{labels.actions}</p>
        <BulletList items={atlas.actions} />
      </div>
      <Stack items={atlas.stack} />
    </section>
  );
}
