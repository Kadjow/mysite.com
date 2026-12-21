import {
  ArrowRight,
  Check,
  Download,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";

import { GithubIcon, Icon, LinkedinIcon } from "@/components/brand/icon";
import { HeroPanel } from "@/components/interactive/hero-panel";
import { ContactActions } from "@/components/interactive/contact-actions";
import { LocalClock } from "@/components/interactive/local-clock";
import { CountUp, Reveal } from "@/components/interactive/motion";
import { ProjectsExplorer } from "@/components/interactive/projects-explorer";
import { SpotlightGrid } from "@/components/interactive/spotlight";
import { profile } from "@/data/profile";
import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";
const h2 =
  "font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[40px]";
const mono = "font-mono text-[13px]";

export function Hero({ content }: { content: SiteContent }) {
  const { hero } = content;
  return (
    <SpotlightGrid>
      <section
        id="inicio"
        className={`${wrap} flex flex-wrap items-center gap-x-16 gap-y-12 pb-20 pt-10 md:pb-28 md:pt-20`}
      >
        <div className="min-w-0 flex-[999_1_540px]">
          <p
            className={`${mono} mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-fg3`}
          >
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
            {hero.titleStart}{" "}
            <span className="text-ac">{hero.titleAccent}</span>
          </h1>
          <p className="mb-8 max-w-[600px] text-[19px] text-fg2">
            {hero.subtitle}
          </p>
          <div className="mb-10 flex flex-wrap gap-3">
            <a
              href="#projetos"
              data-track="cta_click"
              data-track-label="hero_projects"
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-lg bg-ac px-[22px] text-[15px] font-medium text-onac transition-opacity hover:opacity-90"
            >
              {hero.primary}
              <ArrowRight
                className="size-[18px] transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <a
              href="#contato"
              data-track="cta_click"
              data-track-label="hero_contact"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-lg border border-line bg-bg/60 px-[22px] text-[15px] font-medium text-fg backdrop-blur transition-colors hover:border-fg3"
            >
              <Mail className="size-[18px]" aria-hidden="true" />
              {hero.secondary}
            </a>
          </div>
          <p className="mb-6 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl border border-line bg-bg/60 px-3.5 py-1.5 sm:rounded-full text-[14px] text-fg2 backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ac opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-ac" />
            </span>
            <span className="font-mono text-[12px] text-ac">
              {hero.now.label}
            </span>
            {hero.now.role} · {hero.now.company}
          </p>
          <ul
            className={`${mono} flex flex-wrap gap-x-7 gap-y-2.5 border-t border-line pt-6 text-fg3`}
          >
            {hero.proof.map((item, index) => (
              <li key={item.text} className="inline-flex items-center gap-2">
                <Icon name={item.icon} className="size-4 text-ac" />
                <CountUp text={item.text} delay={1.2 + index * 0.15} />
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-in min-w-0 flex-[1_1_360px] lg:max-w-[440px]">
          <HeroPanel panel={content.ui.panel} />
        </div>
      </section>
    </SpotlightGrid>
  );
}

export function Projects({ content }: { content: SiteContent }) {
  const { projects } = content;
  return (
    <section
      id="projetos"
      className={`${wrap} scroll-mt-20 border-t border-line py-20`}
    >
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className={h2}>{projects.title}</h2>
        <p className="max-w-[420px] text-fg2">{projects.intro}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <ProjectsExplorer projects={projects} ui={content.ui} />
      </Reveal>
      <Reveal>
        <a
          href={links.github}
          className="group mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-line px-8 py-6 text-fg transition-colors hover:border-fg3"
        >
          <span className="flex items-center gap-3">
            <GithubIcon className="size-6 text-fg2" />
            <span className="font-display text-lg font-semibold">
              {projects.github.title}
            </span>
          </span>
          <span className="flex items-center gap-2 text-[15px] text-fg3">
            {projects.github.text}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </a>
      </Reveal>
    </section>
  );
}

export function HowIWork({ content }: { content: SiteContent }) {
  return (
    <section
      id="como"
      className={`${wrap} scroll-mt-20 border-t border-line py-20`}
    >
      <Reveal>
        <h2 className={`${h2} mb-12`}>{content.howIWork.title}</h2>
      </Reveal>
      <div className="flex flex-wrap gap-10">
        {content.howIWork.items.map((item, index) => (
          <Reveal
            key={item.title}
            delay={index * 0.12}
            className="group min-w-0 flex-[1_1_280px]"
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="flex size-12 items-center justify-center rounded-xl border border-line text-ac transition-colors duration-300 group-hover:border-ac group-hover:bg-acsoft">
                <Icon name={item.icon} className="size-[22px]" />
              </span>
              <span className={`${mono} text-fg3`}>
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mb-2.5 font-display text-[22px] font-semibold tracking-[-0.02em]">
              {item.title}
            </h3>
            <p className="text-fg2">{item.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Experience({ content }: { content: SiteContent }) {
  return (
    <section
      id="experiencia"
      className={`${wrap} scroll-mt-20 border-t border-line py-20`}
    >
      <Reveal>
        <h2 className={`${h2} mb-10`}>{content.experience.title}</h2>
      </Reveal>
      <ol className="border-b border-line">
        {content.experience.items.map((item, index) => (
          <Reveal
            as="li"
            key={item.role}
            delay={index * 0.08}
            className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line py-6"
          >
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
              <h3 className="mb-1 font-display text-xl font-semibold">
                {item.role}
              </h3>
              <p className="text-fg2">{item.text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

export function StackAndBeyond({ content }: { content: SiteContent }) {
  return (
    <section
      className={`${wrap} flex flex-wrap gap-16 border-t border-line py-20`}
    >
      <Reveal className="min-w-0 flex-[3_1_520px]">
        <h2 className="mb-8 font-display text-[32px] font-semibold tracking-[-0.03em]">
          {content.stack.title}
        </h2>
        <div className="flex flex-col gap-4 text-[15px]">
          {content.stack.groups.map((group) => (
            <div
              key={group.label}
              className="flex flex-wrap items-center gap-2"
            >
              <span
                className={`${mono} flex basis-28 items-center gap-2 text-fg3`}
              >
                <Icon name={group.icon} className="size-4 text-ac" />
                {group.label}
              </span>
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-line px-3 py-1 transition-colors hover:border-ac hover:text-ac"
                >
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.12} className="min-w-0 flex-[2_1_340px]">
        <h2 className="mb-8 font-display text-[32px] font-semibold tracking-[-0.03em]">
          {content.beyond.title}
        </h2>
        <div className="flex flex-col gap-5">
          {content.beyond.items.map((item) => (
            <div key={item.title} className="flex gap-3.5">
              <Icon
                name={item.icon}
                className="mt-0.5 size-[22px] shrink-0 text-ac"
              />
              <p className="text-fg2">
                <span className="font-medium text-fg">{item.title}</span>{" "}
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export function Contact({ content, locale }: { content: SiteContent; locale: string }) {
  const { contact } = content;
  const quick =
    "inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] text-fg2 transition-colors hover:bg-bg/60 hover:text-fg";
  return (
    <section id="contato" className={`${wrap} scroll-mt-20 py-24`}>
      <Reveal>
        <div className="contact-card rounded-3xl border border-line px-6 py-12 sm:px-10 md:px-14 md:py-16">
          <div className="flex flex-wrap items-start gap-x-14 gap-y-10">
            <div className="min-w-0 flex-[999_1_520px]">
              <h2 className="mb-5 max-w-[820px] font-display text-[clamp(36px,4.8vw,64px)] font-semibold leading-[1.05] tracking-[-0.035em]">
                {contact.titleStart} <span className="text-ac">{contact.titleAccent}</span>
              </h2>
              <p className="mb-10 text-[19px] text-fg2">{contact.text}</p>
              <ContactActions contact={contact} />
            </div>
            <aside className="hidden min-w-0 flex-[1_1_260px] flex-col gap-6 rounded-2xl border border-line bg-bg/50 p-6 backdrop-blur lg:flex">
              <div>
                <p className="mb-3 flex items-center gap-2 font-mono text-[12px] text-ac">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-ac opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex size-2 rounded-full bg-ac" />
                  </span>
                  {contact.clock}
                </p>
                <LocalClock locale={locale} />
                <p className="mt-2 font-mono text-[12px] text-fg3">{contact.zone}</p>
              </div>
              <div className="border-t border-line pt-5">
                <p className="mb-3 font-mono text-[12px] text-fg3">{contact.openTo}</p>
                <ul className="flex flex-col gap-2.5 text-[15px]">
                  {contact.openToItems.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check className="size-4 text-ac" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
          <div className="mt-10 border-t border-line pt-6">
            <p className="mb-2 font-mono text-[12px] text-fg3">{contact.or}</p>
            <div className="-ml-3 flex flex-wrap gap-1">
              <a href={links.email} className={quick}>
                <Mail className="size-[18px]" aria-hidden="true" />
                {links.emailLabel}
              </a>
              <a href={links.linkedin} className={quick}>
                <LinkedinIcon className="size-[18px]" />
                LinkedIn
              </a>
              <a href={links.github} className={quick}>
                <GithubIcon className="size-[18px]" />
                GitHub
              </a>
              <a href={links.whatsapp} className={quick}>
                <MessageCircle className="size-[18px]" aria-hidden="true" />
                WhatsApp
              </a>
              <a href={profile.resumeUrl} download className={quick}>
                <Download className="size-[18px]" aria-hidden="true" />
                {contact.resume}
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
