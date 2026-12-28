"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { Dialog } from "radix-ui";
import { ArrowRight, ArrowUpRight, Play, X } from "lucide-react";

import { Icon } from "@/components/brand/icon";
import { Logo } from "@/components/brand/logo";
import type { SiteContent } from "@/i18n";
import type { ProjectCategory } from "@/i18n/types";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

import { SpotlightCard } from "./spotlight";

type Filter = "all" | ProjectCategory;
const FILTERS: Filter[] = ["all", "web", "mobile", "ai", "product", "tools"];

export function ProjectsExplorer({ projects, ui }: { projects: SiteContent["projects"]; ui: SiteContent["ui"] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = projects.items.filter((p) => filter === "all" || p.categories.includes(filter));
  // Destaques (com case e demo) em cards grandes; os demais em cards compactos, sem manutenção de case.
  const items = filtered.filter((p) => p.hasCase || p.hasPage);
  const others = filtered.filter((p) => !p.hasCase && !p.hasPage);
  const labels = [
    ["problem", projects.labels.problem],
    ["decision", projects.labels.decision],
    ["delivery", projects.labels.delivery],
  ] as const;

  return (
    // reducedMotion="user": quem pede menos movimento vê só a troca, sem deslocamentos.
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label={ui.filters.label} className="mb-8 flex flex-wrap gap-2">
        <LayoutGroup id="filters">
          {FILTERS.map((key) => {
            const active = filter === key;
            const count = key === "all" ? projects.items.length : projects.items.filter((p) => p.categories.includes(key)).length;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(key);
                  track("project_filter", { filter: key });
                }}
                className={cn(
                  "relative isolate inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[15px] transition-colors",
                  active ? "border-transparent text-onac" : "border-line text-fg2 hover:border-fg3 hover:text-fg",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-ac"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                <span className="relative">{ui.filters[key]}</span>
                <span className={cn("relative font-mono text-[12px]", active ? "text-onac/80" : "text-fg3")}>{count}</span>
              </button>
            );
          })}
        </LayoutGroup>
      </div>

      <motion.div layout className="flex flex-wrap gap-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((project) => (
            <motion.article
              key={project.slug}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex min-w-0 flex-[1_1_440px]"
            >
              <SpotlightCard className="flex w-full flex-col gap-5 overflow-hidden rounded-xl border border-line bg-surf p-6 sm:p-8">
                <div className="relative flex items-center gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-acsoft text-ac">
                    <Icon name={project.icon} className="size-[22px]" />
                  </span>
                  <p className="font-mono text-[13px] text-ac">{project.tag}</p>
                  {project.demo ? (
                    <span className="ml-auto hidden shrink-0 items-center gap-1.5 rounded-full border border-ac/40 px-2.5 py-0.5 font-mono text-[12px] text-ac sm:inline-flex">
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-ac opacity-70 motion-reduce:hidden" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-ac" />
                      </span>
                      {projects.liveDemo}
                    </span>
                  ) : null}
                </div>
                <h3 className="relative font-display text-2xl font-semibold tracking-[-0.02em]">{project.title}</h3>
                <dl className="relative grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-base sm:grid-cols-[96px_minmax(0,1fr)]">
                  {labels.map(([key, label]) => (
                    <div key={key} className="contents">
                      <dt className="pt-[3px] font-mono text-[13px] text-fg3">{label}</dt>
                      <dd className={key === "delivery" ? "text-fg" : "text-fg2"}>{project[key]}</dd>
                    </div>
                  ))}
                </dl>
                {project.hasCase || project.hasPage || project.demo ? (
                  <div className="relative mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
                    {project.demo ? <DemoDialog title={project.title} demo={project.demo} ui={ui} /> : null}
                    {project.hasCase ? (
                      <Link
                        href={`/projetos/${project.slug}`}
                        className="group inline-flex min-h-11 items-center gap-2 font-medium text-fg transition-colors hover:text-ac"
                      >
                        {projects.viewCase}
                        <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </Link>
                    ) : null}
                    {project.hasPage ? (
                      // Página estática, fora do Next: link comum.
                      <a
                        href={`/projetos/${project.slug}`}
                        className="group inline-flex min-h-11 items-center gap-2 font-medium text-fg transition-colors hover:text-ac"
                      >
                        {projects.viewPage}
                        <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </a>
                    ) : null}
                    {project.repo ? (
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-fg2 transition-colors hover:text-ac"
                      >
                        {projects.viewCode} <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </SpotlightCard>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {others.length ? (
        <>
          <h3 className="mb-5 mt-14 font-display text-xl font-semibold tracking-[-0.02em]">
            {projects.more} <span className="font-mono text-[13px] font-normal text-fg3">{others.length}</span>
          </h3>
          <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {others.map((project) => (
                <motion.article
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex min-w-0"
                >
                  <SpotlightCard className="flex w-full flex-col gap-3 overflow-hidden rounded-xl border border-line bg-surf p-5">
                    <div className="relative flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-acsoft text-ac">
                        <Icon name={project.icon} className="size-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-display text-[17px] font-semibold leading-tight tracking-[-0.01em]">{project.title}</h4>
                        <p className="truncate font-mono text-[12px] text-ac">{project.tag}</p>
                      </div>
                    </div>
                    <p className="relative text-[15px] leading-relaxed text-fg2">{project.problem}</p>
                    <p className="relative text-[15px] leading-relaxed text-fg">{project.delivery}</p>
                    {project.repo ? (
                      <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener"
                        className="relative mt-auto inline-flex min-h-10 items-center gap-1.5 self-start text-[14px] font-medium text-fg hover:text-ac"
                      >
                        {projects.viewCode} <ArrowUpRight className="size-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </SpotlightCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </>
      ) : null}
    </MotionConfig>
  );
}

function DemoDialog({
  title,
  demo,
  ui,
}: {
  title: string;
  demo: { src: string; device: "browser" | "phone" };
  ui: SiteContent["ui"];
}) {
  return (
    <Dialog.Root onOpenChange={(open) => open && track("demo_open", { project: title, where: "home" })}>
      <Dialog.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-ac px-4 font-medium text-onac transition-opacity hover:opacity-90">
        <Play className="size-4" aria-hidden="true" />
        {ui.demo.open}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-3 z-[61] flex flex-col overflow-hidden rounded-2xl border border-line bg-surf shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 md:inset-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg px-5 py-3">
            <div className="flex items-center gap-4">
              <Logo className="text-xl" />
              <span className="h-5 w-px bg-line" aria-hidden="true" />
              <Dialog.Title className="text-[15px] font-medium">{title}</Dialog.Title>
              <Dialog.Description className="hidden font-mono text-[12px] text-fg3 md:block">{ui.demo.hint}</Dialog.Description>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={demo.src}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-medium text-fg hover:border-fg3"
              >
                {ui.demo.full}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <Dialog.Close
                aria-label={ui.demo.close}
                className="flex size-10 items-center justify-center rounded-lg border border-line text-fg hover:border-fg3"
              >
                <X className="size-5" aria-hidden="true" />
              </Dialog.Close>
            </div>
          </div>
          {demo.device === "phone" ? (
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-bg p-4">
              <div className="h-full max-h-[720px] w-full max-w-[380px] overflow-hidden rounded-[36px] border-[8px] border-surf outline outline-1 outline-line">
                <iframe src={demo.src} title={`${title} · demo`} className="size-full border-0" />
              </div>
            </div>
          ) : (
            <iframe src={demo.src} title={`${title} · demo`} className="min-h-0 w-full flex-1 border-0 bg-bg" />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
