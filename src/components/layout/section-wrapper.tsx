import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionWrapperProps = {
  id?: string;
  className?: string;
  containerClassName?: string;
  /** Story segment name (blueprint §4.1): the section's scroll progress becomes `--sp-<seg>` on the story stage. */
  seg?: string;
  children: ReactNode;
};

export function SectionWrapper({
  id,
  className,
  containerClassName,
  seg,
  children,
}: SectionWrapperProps) {
  return (
    <section id={id} data-seg={seg} className={cn("py-18 sm:py-24", className)}>
      <div
        className={cn(
          "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
          containerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}
