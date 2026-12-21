"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const INTERVAL_MS = 3000;

/**
 * Título com o fim trocando entre convites ("Bora" + "tomar um café…", "marcar um café virtual?"…).
 * Todas as frases ocupam a mesma célula do grid, então a altura não pula.
 * Pausa com o mouse em cima, com foco dentro ou fora da tela; com movimento reduzido fica na primeira.
 */
export function RotatingPhrase({ lead, phrases, className }: { lead: string; phrases: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || phrases.length < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % phrases.length), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, visible, phrases.length]);

  return (
    <h2
      ref={ref}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className={className}
    >
      <span className="sr-only">
        {lead} {phrases[0]}
      </span>
      <span aria-hidden="true">
        {lead}{" "}
        <span className="grid">
          {phrases.map((phrase, i) => (
            <span
              key={phrase}
              className={cn(
                "rotating-phrase col-start-1 row-start-1 text-ac",
                i === index ? "is-active" : i === (index - 1 + phrases.length) % phrases.length ? "is-leaving" : "",
              )}
            >
              {phrase}
            </span>
          ))}
        </span>
      </span>
    </h2>
  );
}
