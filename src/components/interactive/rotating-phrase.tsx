"use client";

import { useEffect, useRef, useState } from "react";

// Ritmo fixo por letra: a frase longa demora mais para aparecer, mas a cadência é sempre a mesma.
const TYPE_MS = 42;
const ERASE_MS = 18;
const HOLD_MS = 2200;
const GAP_MS = 350;

/**
 * Título em uma frase só: "Bora" + convite digitado na mesma linha, com cursor.
 * Escreve, segura, apaga e passa para o próximo. Para fora da tela; com movimento reduzido fica no primeiro.
 * A altura mínima reserva espaço para a frase mais longa, então a seção não pula.
 */
export function RotatingPhrase({ lead, phrases, className }: { lead: string; phrases: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(phrases[0]?.length ?? 0);
  const [phase, setPhase] = useState<"hold" | "erase" | "type">("hold");
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || phrases.length < 2) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const full = phrases[index].length;
    let id: number;
    if (phase === "hold") {
      id = window.setTimeout(() => setPhase("erase"), HOLD_MS);
    } else if (phase === "erase") {
      if (length > 0) id = window.setTimeout(() => setLength((n) => n - 1), ERASE_MS);
      else
        id = window.setTimeout(() => {
          setIndex((i) => (i + 1) % phrases.length);
          setPhase("type");
        }, GAP_MS);
    } else if (length < full) {
      id = window.setTimeout(() => setLength((n) => n + 1), TYPE_MS);
    } else {
      id = window.setTimeout(() => setPhase("hold"), 0);
    }
    return () => window.clearTimeout(id);
  }, [visible, phase, length, index, phrases]);

  const text = phrases[index].slice(0, length);

  return (
    <h2 ref={ref} className={className}>
      <span className="sr-only">
        {lead} {phrases[0]}
      </span>
      <span aria-hidden="true">
        {lead} <span className="text-ac">{text}</span>
        <span className="typing-caret" />
      </span>
    </h2>
  );
}
