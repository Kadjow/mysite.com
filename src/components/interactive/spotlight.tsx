"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Fundo com grade e uma luz na cor de destaque que segue o ponteiro.
 * Só CSS variables: sem re-render a cada movimento.
 */
export function SpotlightGrid({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  // Escuta o ponteiro na janela: a luz acompanha o mouse também por baixo do cabeçalho transparente.
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const inside = event.clientY >= rect.top && event.clientY <= rect.bottom;
      el.style.setProperty("--x", `${event.clientX - rect.left}px`);
      el.style.setProperty("--y", `${event.clientY - rect.top}px`);
      el.style.setProperty("--o", inside ? "1" : "0");
    };
    const onLeave = () => el.style.setProperty("--o", "0");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className={cn("spotlight-grid relative isolate", className)}>
      {children}
    </div>
  );
}

/** Card com brilho que acompanha o ponteiro. */
export function SpotlightCard({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--x", `${event.clientX - rect.left}px`);
        el.style.setProperty("--y", `${event.clientY - rect.top}px`);
      }}
      className={cn("spotlight-card", className)}
    >
      {children}
    </div>
  );
}
