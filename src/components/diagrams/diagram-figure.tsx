import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type DiagramFigureProps = {
  caption: string;
  className?: string;
  children: ReactNode;
};

/**
 * Shared shell only: figure + caption. Each diagram owns its geometry and its stages (--p). Mid tier: one-shot on
 * entry (data-reveal); static: final state; story: the stage draws the figure and this canvas is not rendered.
 * The SVG and the overlay labels inside are decorative (aria-hidden): the caption is the text equivalent.
 */
export function DiagramFigure({ caption, className, children }: DiagramFigureProps) {
  return (
    <figure className={cn("diagram", className)}>
      <div className="diagram-canvas" data-reveal="">
        {children}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
