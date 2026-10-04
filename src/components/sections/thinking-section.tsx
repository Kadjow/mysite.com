import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

type ThinkingSectionProps = {
  content: SiteContent;
};

export function ThinkingSection({ content }: ThinkingSectionProps) {
  const { labels, items } = content.thinking;

  return (
    <SectionWrapper id="como-penso">
      <div className="space-y-10">
        <Reveal>
          <SectionHeading {...content.sections.thinking} />
        </Reveal>

        <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item, index) => (
            <li key={item.title}>
              <Reveal delay={0.05 * (index % 3)} className="h-full">
                <Card
                  className={cn(
                    "surface-card h-full rounded-[1.8rem] py-0 transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none hover:-translate-y-0.5 hover:border-border/90 hover:shadow-[var(--shadow-soft)]",
                    item.studying && "border-dashed border-accent/40 bg-background/40",
                  )}
                >
                  <CardContent className="flex h-full flex-col gap-4 px-6 py-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
                      {item.studying ? (
                        <Badge
                          variant="outline"
                          className="rounded-full border-accent/30 bg-accent/10 px-3 py-1 text-[0.7rem] uppercase tracking-[0.16em] text-foreground/80"
                        >
                          {labels.studying}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                    </div>
                    <p className="mt-auto border-t border-border/70 pt-4 text-sm leading-6 text-foreground/88">
                      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {labels.evidence}
                      </span>
                      <br />
                      {item.evidence}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </SectionWrapper>
  );
}
