import { cn } from "@/lib/utils";

/** Monograma da marca: "dag" em Sora 700 com o ponto na cor de destaque. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-[-0.05em] text-fg", className)}>
      dag<span className="text-ac">.</span>
    </span>
  );
}
