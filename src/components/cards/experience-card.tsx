import type { ReactNode } from "react";
import { ArrowUpRight, Quote, type LucideIcon } from "lucide-react";

import { AtlasDiagram } from "@/components/diagrams/atlas-diagram";
import { ExternalLinkButton } from "@/components/shared/external-link-button";
import { TagList } from "@/components/shared/tag-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { EarlierExperienceCopy, ExperienceCopy, SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

type ExperienceLabels = SiteContent["experience"]["labels"];

const cardClassName =
  "surface-card rounded-[1.5rem] py-0 transition-[transform,border-color,box-shadow,background-color] duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none hover:-translate-y-0.5 hover:border-border/90 hover:shadow-[var(--shadow-soft)] sm:rounded-[1.8rem]";
const labelClassName =
  "text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:text-[0.72rem] sm:tracking-[0.18em]";
const boxClassName =
  "rounded-[1.2rem] border border-border/70 bg-background/55 p-3.5 transition-[border-color,background-color] duration-300 ease-out group-hover/card:border-border/85 group-hover/card:bg-background/68 motion-reduce:transition-none sm:rounded-[1.35rem] sm:p-4";
const tagListClassName =
  "gap-1.5 sm:gap-2 [&>*]:h-auto [&>*]:px-2.5 [&>*]:py-1 [&>*]:text-[0.68rem] sm:[&>*]:px-3 sm:[&>*]:text-[0.72rem]";

type ExperienceHeaderProps = {
  icon: LucideIcon;
  company: string;
  role: string;
  meta: string;
  badge?: string;
};

function ExperienceHeader({ icon: Icon, company, role, meta, badge }: ExperienceHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground transition-[background-color,box-shadow,color] duration-300 ease-out group-hover/card:bg-muted/90 group-hover/card:text-accent group-hover/card:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_28px_-18px_var(--surface-glow)] motion-reduce:transition-none sm:size-11">
          <Icon className="size-[1.125rem] sm:size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-foreground sm:text-lg">{role}</p>
          <p className="text-[0.8125rem] leading-5 text-foreground/80 sm:text-sm">{company}</p>
          <p className="text-xs leading-5 text-muted-foreground">{meta}</p>
        </div>
      </div>
      {badge ? (
        <Badge
          variant="outline"
          className="rounded-full border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[0.65rem] uppercase tracking-[0.14em] text-foreground/80 sm:px-3 sm:py-1 sm:text-[0.7rem] sm:tracking-[0.16em]"
        >
          {badge}
        </Badge>
      ) : null}
    </div>
  );
}

function BulletList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-2 text-sm leading-6 text-foreground/88 sm:gap-3 sm:leading-7", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 sm:gap-3">
          <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function LabeledBlock({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-2 sm:space-y-3", className)}>
      <p className={labelClassName}>{label}</p>
      {children}
    </div>
  );
}

type ExperienceCardProps = {
  id: string;
  icon: LucideIcon;
  experience: ExperienceCopy;
  period: string;
  badge?: string;
  wide?: boolean;
  testimonial?: SiteContent["experience"]["slingui"]["testimonial"];
  link?: { href: string; label: string };
};

export function ExperienceCard({
  id,
  icon,
  experience,
  period,
  badge,
  wide = false,
  testimonial,
  link,
}: ExperienceCardProps) {
  return (
    <Card id={id} className={cn(cardClassName, "h-full")}>
      <CardContent className="flex h-full flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-6">
        <ExperienceHeader
          icon={icon}
          company={experience.company}
          role={experience.role}
          meta={`${period} · ${experience.location}`}
          badge={badge}
        />

        <p className="text-sm leading-6 text-muted-foreground sm:leading-7">{experience.summary}</p>

        <BulletList items={experience.highlights} className={cn(wide && "lg:grid-cols-2 lg:gap-x-8")} />

        {testimonial ? (
          <figure className={boxClassName}>
            <Quote className="size-4 text-accent" aria-hidden="true" />
            <blockquote className="mt-2 text-sm leading-6 text-foreground/88 italic sm:leading-7">
              “{testimonial.quote}”
            </blockquote>
            <figcaption className="mt-3 text-xs leading-5 text-muted-foreground">
              <span className="font-semibold text-foreground">{testimonial.author}</span>
              {" · "}
              {testimonial.authorTitle}
            </figcaption>
          </figure>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          <TagList items={experience.stack} className={tagListClassName} />
          {link ? (
            <ExternalLinkButton href={link.href} variant="outline" size="sm">
              {link.label}
              <ArrowUpRight />
            </ExternalLinkButton>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

type AtlasCaseCardProps = {
  icon: LucideIcon;
  atlas: SiteContent["experience"]["atlas"];
  period: string;
  labels: ExperienceLabels;
};

export function AtlasCaseCard({ icon, atlas, period, labels }: AtlasCaseCardProps) {
  return (
    <Card id="atlas" className={cn(cardClassName, "mesh-border")}>
      <CardContent className="space-y-5 px-4 py-5 sm:space-y-6 sm:px-7 sm:py-7">
        <ExperienceHeader
          icon={icon}
          company={atlas.company}
          role={atlas.role}
          meta={`${period} · ${atlas.location}`}
          badge={labels.case}
        />

        <AtlasDiagram copy={atlas.diagram} />

        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          <div className="space-y-5">
            <LabeledBlock label={labels.context}>
              <p className="text-sm leading-6 text-foreground/88 sm:leading-7">{atlas.context}</p>
            </LabeledBlock>
            <LabeledBlock label={labels.challenges}>
              <BulletList items={atlas.challenges} />
            </LabeledBlock>
            <LabeledBlock label={labels.results} className={boxClassName}>
              <BulletList items={atlas.results} className="font-medium text-foreground" />
            </LabeledBlock>
          </div>

          <LabeledBlock label={labels.actions}>
            <BulletList items={atlas.actions} />
          </LabeledBlock>
        </div>

        <TagList items={atlas.stack} className={tagListClassName} />
      </CardContent>
    </Card>
  );
}

type EarlierExperienceCardProps = {
  title: string;
  description: string;
  items: Array<EarlierExperienceCopy & { id: string; period: string }>;
  takeawayLabel: string;
};

export function EarlierExperienceCard({
  title,
  description,
  items,
  takeawayLabel,
}: EarlierExperienceCardProps) {
  return (
    <Card className={cn(cardClassName, "bg-background/40")}>
      <CardContent className="space-y-4 px-4 py-4 sm:space-y-5 sm:px-6 sm:py-6">
        <div className="space-y-1">
          <p className="text-base font-semibold text-foreground sm:text-lg">{title}</p>
          <p className="text-sm leading-6 text-muted-foreground">{description}</p>
        </div>

        <ul className="divide-y divide-border/70">
          {items.map((item) => (
            <li key={item.company} id={item.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {item.role} · {item.company}
                </p>
                <p className="text-xs leading-5 text-muted-foreground">{item.period}</p>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{item.summary}</p>
              <p className="text-sm leading-6 text-foreground/88">
                <span className="font-semibold">{takeawayLabel}: </span>
                {item.takeaway}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
