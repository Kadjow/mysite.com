import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger position; delay = min(index × 50ms, cap). */
  index?: number;
  as?: "div" | "li";
};

export function Reveal({ children, className, index = 0, as: Tag = "div" }: RevealProps) {
  return (
    <Tag data-reveal="" className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
