import type { LucideIcon } from "lucide-react";

import { TagList } from "@/components/shared/tag-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

type Capability = SiteContent["capabilities"]["deepening"];

type EvidenceTag = { id: string; name: string; target?: string };

type CapabilityCardProps = {
  capability: Capability;
  /** Derived from src/data/evidence.ts: the same relations the matrix draws. */
  evidence: EvidenceTag[];
  icon: LucideIcon;
  evidenceLabel: string;
  deepeningLabel?: string;
  id?: string;
  /** Story segment: its progress lights the capability's row on the stage matrix. */
  seg?: string;
};

export function CapabilityCard({
  capability,
  evidence,
  icon: Icon,
  evidenceLabel,
  deepeningLabel,
  id,
  seg,
}: CapabilityCardProps) {
  return (
    <Card
      id={id}
      data-seg={seg}
      className={cn(
        "story-plain surface-card h-full rounded-[1.9rem] py-0 transition-[transform,border-color,box-shadow,background-color] duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none hover:-translate-y-0.5 hover:border-border/90 hover:shadow-[var(--shadow-soft)]",
        deepeningLabel && "border-dashed border-accent/40 bg-background/40",
      )}
    >
      <CardContent className="flex h-full flex-col gap-5 px-6 py-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-foreground transition-[background-color,box-shadow,color] duration-300 ease-out group-hover/card:bg-muted/90 group-hover/card:text-accent group-hover/card:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_28px_-18px_var(--surface-glow)] motion-reduce:transition-none">
              <Icon className="size-5 transition-transform duration-300 ease-out group-hover/card:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none" />
            </span>
            {deepeningLabel ? (
              <Badge
                variant="outline"
                className="rounded-full border-accent/30 bg-accent/10 px-3 py-1 text-[0.7rem] uppercase tracking-[0.16em] text-foreground/80"
              >
                {deepeningLabel}
              </Badge>
            ) : null}
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold tracking-tight text-foreground">
              {capability.title}
            </h3>
            <p className="text-sm leading-7 text-muted-foreground">
              {capability.description}
            </p>
          </div>
        </div>

        <TagList
          items={capability.items}
          className="transition-[border-color,background-color,color,box-shadow] duration-300 ease-out motion-reduce:transition-none group-hover/card:[&_[data-slot=badge]]:border-border/85 group-hover/card:[&_[data-slot=badge]]:bg-background/82 group-hover/card:[&_[data-slot=badge]]:text-foreground/78"
        />

        {/* Below md the matrix is display:none and these tags carry the same relations; from md up they are hidden, except in
            the story tier, where the table leaves and these links are the one representation (story.css). */}
        <div className="capability-evidence mt-auto border-t border-border/70 pt-4">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {evidenceLabel}
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {evidence.map((item) => {
              const chip = "inline-flex min-h-11 items-center rounded-full border border-border/70 px-3 text-xs text-foreground/88";
              return (
                <li key={item.id}>
                  {item.target ? (
                    <a href={item.target} className={cn(chip, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
                      {item.name}
                    </a>
                  ) : (
                    <span className={chip}>{item.name}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
