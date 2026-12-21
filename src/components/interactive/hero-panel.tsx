"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";

import type { SiteContent } from "@/i18n";
import { cn } from "@/lib/utils";

type Panel = SiteContent["ui"]["panel"];

const STEP_MS = 1500;

/**
 * Painel do hero: uma entrega andando do problema até a produção.
 * Com movimento reduzido, mostra direto o estado final.
 */
export function HeroPanel({ panel, startDelay = 1200 }: { panel: Panel; startDelay?: number }) {
  const reduce = useReducedMotion();
  const total = panel.stages.length;
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce) {
      // Movimento reduzido: mostra o estado final, sem animação (só no cliente, para não divergir do HTML do servidor).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStep(total);
      return undefined;
    }
    const timers: number[] = [];
    const start = run === 0 ? startDelay : 200;
    for (let i = 1; i <= total; i += 1) {
      timers.push(window.setTimeout(() => setStep(i), start + i * STEP_MS));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduce, run, total, startDelay]);

  const done = step >= total;
  const replay = () => {
    setStep(0);
    setRun((value) => value + 1);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surf/80 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.6)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </div>
        <span className="font-mono text-[12px] text-fg3">~/dag/{panel.title}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors",
            done ? "bg-acsoft text-ac" : "bg-line/60 text-fg3",
          )}
        >
          <span className={cn("size-1.5 rounded-full", done ? "bg-ac" : "animate-pulse bg-fg3")} aria-hidden="true" />
          {done ? panel.live : panel.running}
        </span>
      </div>

      <ol className="flex flex-col gap-1 p-4" aria-label={panel.title}>
        {panel.stages.map((stage, index) => {
          const state = index < step ? "done" : index === step ? "active" : "todo";
          return (
            <li
              key={stage.title}
              aria-current={state === "active" ? "step" : undefined}
              className={cn(
                "relative flex gap-3.5 rounded-xl px-3 py-2.5 transition-colors duration-500",
                state === "active" && "bg-bg/70",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] transition-all duration-500",
                  state === "done" && "border-ac bg-ac text-onac",
                  state === "active" && "border-ac text-ac",
                  state === "todo" && "border-line text-fg3",
                )}
              >
                {state === "done" ? <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> : <span className="font-mono">{index + 1}</span>}
              </span>
              <div className="min-w-0">
                <p className={cn("text-[15px] font-medium transition-colors duration-500", state === "todo" ? "text-fg3" : "text-fg")}>
                  {stage.title}
                </p>
                <AnimatePresence initial={false}>
                  {state !== "todo" ? (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.35 }}
                      className="overflow-hidden text-[13px] text-fg2"
                    >
                      {stage.detail}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-bg/60 px-5 py-3 font-mono text-[12px]">
        <span className="min-w-0 truncate text-fg3" aria-live="polite">
          <span className="text-ac">$</span>{" "}
          {done ? panel.stages[total - 1].cmd : panel.stages[Math.min(step, total - 1)].cmd}
          {!done ? <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-fg3 motion-reduce:hidden" aria-hidden="true" /> : null}
          {done ? <span className="ml-2 text-ac">✓</span> : null}
        </span>
        <button
          type="button"
          onClick={replay}
          disabled={!done}
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2 text-fg2 transition-colors hover:text-fg disabled:opacity-0"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {panel.replay}
        </button>
      </div>

      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-ac"
        initial={false}
        animate={{ scaleX: step / total }}
        style={{ originX: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}
