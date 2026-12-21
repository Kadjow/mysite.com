"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";

/** Entra suavemente quando aparece na tela. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const reduce = useReducedMotion();
  const Component = motion[as];
  // Mesmo elemento no servidor e no cliente; com movimento reduzido só não há deslocamento nem duração.
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={reduce ? { duration: 0 } : { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Component>
  );
}

/** Conta do zero até o número no começo do texto ("300+ páginas" → 0…300). */
export function CountUp({ text, delay = 0 }: { text: string; delay?: number }) {
  const match = text.match(/^(\d+)([\s\S]*)$/);
  const target = match ? Number(match[1]) : null;
  const rest = match ? match[2] : text;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [value, setValue] = useState<number | null>(null);

  useEffect(() => {
    if (target === null) return undefined;
    if (reduce) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(target);
      return undefined;
    }
    if (!inView) return undefined;
    const controls = animate(0, target, {
      duration: target > 50 ? 1.6 : 1,
      delay,
      ease: "easeOut",
      onUpdate: (latest) => setValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, target, reduce, delay]);

  if (target === null) return <span>{text}</span>;
  return (
    <span ref={ref}>
      <span aria-hidden="true" className="tabular-nums">
        {value ?? 0}
      </span>
      <span className="sr-only">{target}</span>
      {rest}
    </span>
  );
}

/** Revela um título palavra por palavra quando ele aparece na tela. */
export function WordsReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ staggerChildren: reduce ? 0 : 0.07, delayChildren: delay }}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block whitespace-pre"
          variants={{
            hidden: { opacity: 0, y: "0.5em", filter: "blur(6px)" },
            show: { opacity: 1, y: 0, filter: "blur(0px)", transition: reduce ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
          }}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </motion.span>
  );
}
