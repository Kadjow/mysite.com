import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { CommunityCopy } from "@/i18n";

type BeyondCodeCardProps = {
  item: CommunityCopy;
  icon: LucideIcon;
  action?: ReactNode;
  /** The period runs until today (DevParaná): a cyan node marks it. */
  current?: boolean;
};

export function BeyondCodeCard({ item, icon: Icon, action, current = false }: BeyondCodeCardProps) {
  return (
    <Card className="surface-card h-full rounded-[1.8rem] py-0 transition-all duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none hover:-translate-y-0.5 hover:border-border/90 hover:shadow-[var(--shadow-soft)]">
      <CardContent className="flex h-full flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted text-foreground transition-[background-color,color] duration-300 ease-out group-hover/card:text-accent motion-reduce:transition-none sm:size-11">
            <Icon className="size-4 sm:size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-base font-semibold text-foreground sm:text-lg">{item.organization}</p>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {item.role} ·{" "}
              <span className="font-mono text-[11px] tracking-[0.12em]">
                {current ? <span className="community-current" aria-hidden="true" /> : null}
                {item.period}
              </span>
            </p>
          </div>
        </div>
        <p className="text-sm leading-6 text-foreground/88 sm:leading-7">{item.summary}</p>
        {action ? <div className="mt-auto">{action}</div> : null}
      </CardContent>
    </Card>
  );
}
