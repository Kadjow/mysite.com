import type { ReactNode } from "react";

import { ScrollProgress } from "@/components/motion/scroll-progress";
import { cn } from "@/lib/utils";

type DiagramFigureProps = {
  caption: string;
  className?: string;
  children: ReactNode;
};

/**
 * Shared shell only: figure + caption + progress driver. Each diagram owns its geometry and its stages.
 * The SVG and the overlay labels inside are decorative (aria-hidden): the caption is the text equivalent.
 */
export function DiagramFigure({ caption, className, children }: DiagramFigureProps) {
  return (
    <figure className={cn("diagram", className)}>
      <ScrollProgress>
        <div className="diagram-canvas" data-reveal="">
          {children}
        </div>
      </ScrollProgress>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
