"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowRight, Check, ChevronsRight, Copy, Mail, MessageCircle, RotateCcw } from "lucide-react";

import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";

type Contact = SiteContent["contact"];

const HANDLE = 56;
const PAD = 6;

type Particle = { id: number; x: number; y: number; size: number; delay: number };

/**
 * Destaque do contato: arrastar até o fim "destrava" a conversa, com um estouro de luz.
 * O controle também é um botão: Enter ou Espaço fazem o mesmo, e com movimento reduzido não há animação.
 */
export function ContactCta({ contact }: { contact: Contact }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const x = useMotionValue(0);
  const fill = useTransform(x, (v) => v + HANDLE + PAD);
  const labelOpacity = useTransform(x, [0, Math.max(1, max * 0.5)], [1, 0]);

  useEffect(() => {
    const measure = () => {
      const el = trackRef.current;
      if (el) setMax(Math.max(0, el.clientWidth - HANDLE - PAD * 2));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (trackRef.current) observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [done]);

  const completing = useRef(false);
  const dragged = useRef(false);

  const complete = () => {
    if (completing.current) return;
    completing.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      x.set(max);
    } else {
      void animate(x, max, { type: "spring", stiffness: 500, damping: 40 });
      setParticles(
        Array.from({ length: 26 }, (_, i) => {
          const angle = (Math.PI * 2 * i) / 26 + Math.random() * 0.3;
          const dist = 90 + Math.random() * 140;
          return { id: Date.now() + i, x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, size: 6 + Math.random() * 8, delay: Math.random() * 0.1 };
        }),
      );
    }
    window.setTimeout(() => setDone(true), reduce ? 0 : 900);
  };

  const reset = () => {
    completing.current = false;
    setDone(false);
    setParticles([]);
    x.set(0);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.emailLabel);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = links.email;
    }
  };

  return (
    <div className="relative min-h-[132px]">
      <AnimatePresence mode="wait" initial={false}>
        {!done ? (
          <motion.div key="drag" exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="relative">
            <div
              ref={trackRef}
              className="relative h-[68px] w-full max-w-[560px] overflow-hidden rounded-full border border-line bg-bg/70 backdrop-blur"
            >
              <motion.div aria-hidden="true" className="absolute inset-y-0 left-0 rounded-full bg-acsoft" style={{ width: fill }} />
              <motion.span
                aria-hidden="true"
                style={{ opacity: labelOpacity }}
                className="contact-shimmer pointer-events-none absolute inset-y-0 left-[72px] right-5 flex items-center justify-center text-center text-[14px] font-medium leading-tight sm:text-[15px]"
              >
                {contact.drag}
              </motion.span>
              <motion.button
                type="button"
                aria-label={contact.dragAria}
                onClick={() => {
                  // Um arraste termina com um clique: só conta como clique quando não houve arraste.
                  if (dragged.current) {
                    dragged.current = false;
                    return;
                  }
                  complete();
                }}
                onDragStart={() => {
                  dragged.current = true;
                }}
                drag="x"
                dragConstraints={{ left: 0, right: max }}
                dragElastic={0}
                dragMomentum={false}
                onDragEnd={() => {
                  if (x.get() >= max * 0.8) complete();
                  else void animate(x, 0, { type: "spring", stiffness: 500, damping: 35 });
                }}
                style={{ x, width: HANDLE, height: HANDLE, top: PAD, left: PAD }}
                whileTap={{ scale: 0.95 }}
                className="contact-handle absolute flex cursor-grab touch-none items-center justify-center rounded-full bg-ac text-onac active:cursor-grabbing"
              >
                <ChevronsRight className="size-6" aria-hidden="true" />
              </motion.button>
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10 h-[68px] w-full max-w-[560px]">
              {particles.length ? (
                <>
                  <span className="contact-ring absolute right-[34px] top-1/2 size-14 rounded-full border-2 border-ac" />
                  <span className="contact-flash absolute right-[34px] top-1/2 size-40 rounded-full bg-ac blur-2xl" />
                </>
              ) : null}
              {particles.map((p) => (
                <span
                  key={p.id}
                  className="contact-particle absolute right-[34px] top-1/2 rounded-full bg-ac shadow-[0_0_12px_var(--ac)]"
                  style={
                    {
                      width: p.size,
                      height: p.size,
                      "--tx": `${p.x}px`,
                      "--ty": `${p.y}px`,
                      animationDelay: `${p.delay}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[640px]"
            role="status"
          >
            <p className="mb-1 flex items-center gap-2 font-display text-2xl font-semibold tracking-[-0.02em]">
              <span className="flex size-7 items-center justify-center rounded-full bg-ac text-onac">
                <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
              </span>
              {contact.doneTitle}
            </p>
            <p className="mb-5 text-fg2">{contact.doneText}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={links.whatsapp}
                target="_blank"
                rel="noopener"
                className="group inline-flex min-h-14 items-center gap-3 rounded-xl bg-ac px-6 text-base font-medium text-onac transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="size-5" aria-hidden="true" />
                {contact.whatsapp}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
              <a
                href={links.email}
                className="group inline-flex min-h-14 items-center gap-3 rounded-xl border border-ac/60 bg-acsoft px-6 text-base font-medium text-fg transition-transform hover:-translate-y-0.5"
              >
                <Mail className="size-5 text-ac" aria-hidden="true" />
                {contact.email}
              </a>
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-14 items-center gap-2 rounded-xl border border-line px-5 text-[15px] text-fg2 transition-colors hover:border-fg3 hover:text-fg"
              >
                {copied ? <Check className="size-4 text-ac" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copied ? contact.copied : contact.copy}
              </button>
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-mono text-[12px] text-fg3 hover:text-fg"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {contact.again}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
