import { ArrowRight, Download, Mail, MapPin, MessageCircle } from "lucide-react";

import { GithubIcon, Icon, LinkedinIcon } from "@/components/brand/icon";
import { profile } from "@/data/profile";
import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";
const h2 = "font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[40px]";
const mono = "font-mono text-[13px]";

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content;
  return (
    <section id="inicio" className={`${wrap} flex flex-wrap items-end gap-16 pb-20 pt-12 md:pb-28 md:pt-24`}>
      <div className="hero-in min-w-0 flex-[999_1_560px]">
        <p className={`${mono} mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg3`}>
          <span className="inline-flex items-baseline gap-2.5">
            <span className="size-2 shrink-0 self-center rounded-full bg-ac" />
            {hero.eyebrow}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {hero.location}
          </span>
        </p>
        <h1 className="mb-7 max-w-[880px] font-display text-[clamp(40px,5.4vw,72px)] font-semibold leading-[1.05] tracking-[-0.035em]">
          {hero.titleStart} <span className="text-ac">{hero.titleAccent}</span>
        </h1>
        <p className="mb-8 max-w-[600px] text-[19px] text-fg2">{hero.subtitle}</p>
        <div className="mb-12 flex flex-wrap gap-3">
          <a
            href="#projetos"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-ac px-[22px] text-[15px] font-medium text-onac transition-opacity hover:opacity-90"
          >
            {hero.primary}
            <ArrowRight className="size-[18px]" aria-hidden="true" />
          </a>
          <a
            href="#contato"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-line px-[22px] text-[15px] font-medium text-fg transition-colors hover:border-fg3"
          >
            <Mail className="size-[18px]" aria-hidden="true" />
            {hero.secondary}
          </a>
        </div>
        <ul className={`${mono} flex flex-wrap gap-x-7 gap-y-2.5 border-t border-line pt-6 text-fg3`}>
          {hero.proof.map((item) => (
            <li key={item.text} className="inline-flex items-center gap-2">
              <Icon name={item.icon} className="size-4 text-ac" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>

      <aside className="hero-in min-w-0 max-w-[400px] flex-[1_1_300px] rounded-xl border border-line bg-surf p-7">
        <p className={`${mono} mb-5 flex items-center gap-2 text-ac`}>
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ac opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-ac" />
          </span>
          {hero.now.label}
        </p>
        <p className="font-display text-[20px] font-semibold tracking-[-0.02em]">{hero.now.role}</p>
        <p className="mb-6 text-fg2">{hero.now.company}</p>
        <p className={`${mono} mb-3 text-fg3`}>{hero.now.focusLabel}</p>
        <ul className="mb-6 flex flex-col gap-2 text-[15px]">
          {hero.now.focus.map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <span className="size-1.5 rounded-full bg-fg3" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
        <p className="border-t border-line pt-5 text-[15px] text-fg">{hero.now.availability}</p>
      </aside>
    </section>
  );
}

export function Projects({ content }: { content: SiteContent }) {
  const { projects } = content;
  const labels = [
    ["problem", projects.labels.problem],
    ["decision", projects.labels.decision],
    ["delivery", projects.labels.delivery],
  ] as const;
  return (
    <section id="projetos" className={`${wrap} scroll-mt-6 border-t border-line py-20`}>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className={h2}>{projects.title}</h2>
        <p className="max-w-[420px] text-fg2">{projects.intro}</p>
      </div>
      <div className="flex flex-wrap gap-5">
        {projects.items.map((project) => (
          <article
            key={project.slug}
            className="flex min-w-0 flex-[1_1_440px] flex-col gap-5 rounded-xl border border-line bg-surf p-6 sm:p-8"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-acsoft text-ac">
                <Icon name={project.icon} className="size-[22px]" />
              </span>
              <p className={`${mono} text-ac`}>{project.tag}</p>
              {project.hasDemo ? (
                <span className={`${mono} ml-auto hidden shrink-0 items-center gap-1.5 rounded-full border border-ac/40 px-2.5 py-0.5 text-[12px] text-ac sm:inline-flex`}>
                  <span className="size-1.5 rounded-full bg-ac" aria-hidden="true" />
                  {projects.liveDemo}
                </span>
              ) : null}
            </div>
            <h3 className="font-display text-2xl font-semibold tracking-[-0.02em]">{project.title}</h3>
            <dl className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-base sm:grid-cols-[96px_minmax(0,1fr)]">
              {labels.map(([key, label]) => (
                <div key={key} className="contents">
                  <dt className={`${mono} pt-[3px] text-fg3`}>{label}</dt>
                  <dd className={key === "delivery" ? "text-fg" : "text-fg2"}>{project[key]}</dd>
                </div>
              ))}
            </dl>
            {project.hasCase ? (
              <a
                href={`/projetos/${project.slug}`}
                className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-medium text-fg transition-colors hover:text-ac"
              >
                {project.hasDemo ? projects.viewDemo : projects.viewCase}
                <ArrowRight className="size-[18px]" aria-hidden="true" />
              </a>
            ) : null}
          </article>
        ))}
      </div>
      <a
        href={links.github}
        className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-line px-8 py-6 text-fg transition-colors hover:border-fg3"
      >
        <span className="flex items-center gap-3">
          <GithubIcon className="size-6 text-fg2" />
          <span className="font-display text-lg font-semibold">{projects.github.title}</span>
        </span>
        <span className="flex items-center gap-2 text-[15px] text-fg3">
          {projects.github.text}
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </a>
    </section>
  );
}

export function HowIWork({ content }: { content: SiteContent }) {
  return (
    <section id="como" className={`${wrap} scroll-mt-6 border-t border-line py-20`}>
      <h2 className={`${h2} mb-12`}>{content.howIWork.title}</h2>
      <div className="flex flex-wrap gap-10">
        {content.howIWork.items.map((item, index) => (
          <div key={item.title} className="min-w-0 flex-[1_1_280px]">
            <div className="mb-5 flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-xl border border-line text-ac">
                <Icon name={item.icon} className="size-[22px]" />
              </span>
              <span className={`${mono} text-fg3`}>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="mb-2.5 font-display text-[22px] font-semibold tracking-[-0.02em]">{item.title}</h3>
            <p className="text-fg2">{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Experience({ content }: { content: SiteContent }) {
  return (
    <section id="experiencia" className={`${wrap} scroll-mt-6 border-t border-line py-20`}>
      <h2 className={`${h2} mb-10`}>{content.experience.title}</h2>
      <ol className="border-b border-line">
        {content.experience.items.map((item) => (
          <li key={item.role} className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line py-6">
            <span
              className={`${mono} flex shrink-0 basis-40 items-center gap-2.5 self-start pt-1 ${item.current ? "text-ac" : "text-fg3"}`}
            >
              <span
                className={`size-2 rounded-full ${item.current ? "bg-ac" : "border border-fg3"}`}
                aria-hidden="true"
              />
              {item.period}
            </span>
            <div className="min-w-0 flex-[999_1_420px]">
              <h3 className="mb-1 font-display text-xl font-semibold">{item.role}</h3>
              <p className="text-fg2">{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function StackAndBeyond({ content }: { content: SiteContent }) {
  return (
    <section className={`${wrap} flex flex-wrap gap-16 border-t border-line py-20`}>
      <div className="min-w-0 flex-[3_1_520px]">
        <h2 className="mb-8 font-display text-[32px] font-semibold tracking-[-0.03em]">{content.stack.title}</h2>
        <div className="flex flex-col gap-4 text-[15px]">
          {content.stack.groups.map((group) => (
            <div key={group.label} className="flex flex-wrap items-center gap-2">
              <span className={`${mono} flex basis-28 items-center gap-2 text-fg3`}>
                <Icon name={group.icon} className="size-4 text-ac" />
                {group.label}
              </span>
              {group.items.map((item) => (
                <span key={item} className="rounded-md border border-line px-3 py-1">
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="min-w-0 flex-[2_1_340px]">
        <h2 className="mb-8 font-display text-[32px] font-semibold tracking-[-0.03em]">{content.beyond.title}</h2>
        <div className="flex flex-col gap-5">
          {content.beyond.items.map((item) => (
            <div key={item.title} className="flex gap-3.5">
              <Icon name={item.icon} className="mt-0.5 size-[22px] shrink-0 text-ac" />
              <p className="text-fg2">
                <span className="font-medium text-fg">{item.title}</span> {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({ content }: { content: SiteContent }) {
  const button =
    "inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-line px-[22px] text-[15px] font-medium text-fg transition-colors hover:border-fg3";
  return (
    <section id="contato" className={`${wrap} scroll-mt-6 border-t border-line py-24`}>
      <h2 className="mb-5 max-w-[780px] font-display text-[clamp(36px,4.4vw,56px)] font-semibold leading-[1.08] tracking-[-0.035em]">
        {content.contact.titleStart} <span className="text-ac">{content.contact.titleAccent}</span>
      </h2>
      <p className="mb-10 text-[19px] text-fg2">{content.contact.text}</p>
      <div className="flex flex-wrap gap-3">
        <a
          href={links.email}
          className="inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-ac px-[22px] text-[15px] font-medium text-onac transition-opacity hover:opacity-90"
        >
          <Mail className="size-[18px]" aria-hidden="true" />
          {links.emailLabel}
        </a>
        <a href={links.linkedin} className={button}>
          <LinkedinIcon className="size-[18px]" />
          LinkedIn
        </a>
        <a href={links.github} className={button}>
          <GithubIcon className="size-[18px]" />
          GitHub
        </a>
        <a href={links.whatsapp} className={button}>
          <MessageCircle className="size-[18px]" aria-hidden="true" />
          WhatsApp
        </a>
        <a href={profile.resumeUrl} download className={button}>
          <Download className="size-[18px]" aria-hidden="true" />
          {content.contact.resume}
        </a>
      </div>
    </section>
  );
}
