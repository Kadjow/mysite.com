import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Info } from "lucide-react";

import { Icon } from "@/components/brand/icon";
import { Logo } from "@/components/brand/logo";
import { DemoFrame } from "@/components/case/demo-frame";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentContent } from "@/i18n";
import { ptBR } from "@/i18n/locales/pt-BR";

type Props = { params: Promise<{ slug: string }> };

const wrap = "mx-auto max-w-[1200px] px-6 md:px-8";
const mono = "font-mono text-[13px]";

export function generateStaticParams() {
  return Object.keys(ptBR.cases).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { content } = await getCurrentContent();
  const study = content.cases[slug];
  if (!study) return {};
  return {
    title: `${study.title} · ${content.metadata.caseTitle}`,
    description: study.summary,
    openGraph: { title: `${study.title} · dag.`, description: study.summary },
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const { content, locale } = await getCurrentContent();
  const study = content.cases[slug];
  if (!study) notFound();
  const l = content.caseLabels;
  const repo = content.projects.items.find((item) => item.slug === study.slug)?.repo;

  return (
    <>
      <SiteHeader content={content} locale={locale} />
      <main id="conteudo">
        <section className={`${wrap} pb-16 pt-8 md:pt-12`}>
          <Link href="/#projetos" className={`${mono} inline-flex min-h-11 items-center gap-2 text-fg3 hover:text-fg`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {l.back}
          </Link>
          <div className="mb-5 mt-8 flex items-center gap-3.5">
            <span className="flex size-12 items-center justify-center rounded-xl bg-acsoft text-ac">
              <Icon name={study.icon} className="size-6" />
            </span>
            <p className={`${mono} text-ac`}>{study.tag}</p>
          </div>
          <h1 className="mb-5 font-display text-[clamp(40px,5vw,64px)] font-semibold leading-[1.05] tracking-[-0.035em]">
            {study.title}
          </h1>
          <p className="mb-12 max-w-[720px] text-xl text-fg2">{study.summary}</p>
          {repo ? (
            <a
              href={repo}
              target="_blank"
              rel="noopener"
              className="-mt-6 mb-10 inline-flex min-h-11 items-center gap-2 font-medium text-fg transition-colors hover:text-ac"
            >
              {l.code} <ArrowUpRight className="size-[18px]" aria-hidden="true" />
            </a>
          ) : null}
          <dl className="flex flex-wrap gap-x-12 gap-y-6 border-t border-line pt-7">
            {study.meta.map((item) => (
              <div key={item.label} className="min-w-0 flex-[1_1_220px]">
                <dt className={`${mono} mb-1.5 text-fg3`}>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
            <div className="min-w-0 flex-[1_1_160px]">
              <dt className={`${mono} mb-1.5 text-fg3`}>{l.status}</dt>
              <dd className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-ac" aria-hidden="true" />
                {study.status}
              </dd>
            </div>
          </dl>
        </section>

        {study.demo ? (
          <section id="demo" className={`${wrap} pb-24`}>
            <div className="overflow-hidden rounded-2xl border border-line bg-surf">
              <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-line bg-bg px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <Logo className="text-xl" />
                  <span className="h-5 w-px bg-line" aria-hidden="true" />
                  <span className="text-[15px] font-medium">{study.title}</span>
                  <span className={`${mono} inline-flex items-center gap-1.5 rounded-full bg-acsoft px-2.5 py-1 text-[12px] text-ac`}>
                    <span className="size-1.5 rounded-full bg-ac" aria-hidden="true" />
                    {l.demoBadge}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={study.demo.src}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line px-3.5 text-sm font-medium text-fg hover:border-fg3"
                  >
                    {l.fullscreen}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
              <div className="flex flex-col gap-10 p-5 md:p-8 lg:flex-row lg:items-start">
                <DemoFrame src={study.demo.src} title={`${study.title} · ${l.demoBadge}`} device={study.demo.device} />
                <div className="min-w-0 lg:max-w-[320px] lg:flex-none">
                  <h2 className="mb-3 font-display text-[26px] font-semibold tracking-[-0.02em]">{study.demo.title}</h2>
                  <p className="mb-7 text-fg2">{study.demo.intro}</p>
                  <ol className="mb-8 flex flex-col gap-4">
                    {study.demo.steps.map((step, index) => (
                      <li key={step} className="flex items-start gap-3.5">
                        <span className={`${mono} flex size-7 shrink-0 items-center justify-center rounded-full border border-line text-[12px] text-ac`}>
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="flex items-start gap-2.5 text-sm text-fg3">
                    <Info className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
                    {study.demo.note}
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section className={`${wrap} flex flex-wrap gap-10 border-t border-line py-20`}>
          {(
            [
              [l.problem, study.problem, false],
              [l.decision, study.decision, false],
              [l.delivery, study.delivery, true],
            ] as const
          ).map(([label, text, accent]) => (
            <div key={label} className="min-w-0 flex-[1_1_300px]">
              <p className={`${mono} mb-3 ${accent ? "text-ac" : "text-fg3"}`}>{label}</p>
              <p className="text-[19px] leading-normal">{text}</p>
            </div>
          ))}
        </section>

        <section className={`${wrap} border-t border-line py-20`}>
          <h2 className="mb-3 font-display text-[32px] font-semibold tracking-[-0.03em]">{study.parts.title}</h2>
          <p className="mb-10 max-w-[640px] text-fg2">{study.parts.intro}</p>
          <ul className="flex flex-wrap justify-center gap-4">
            {study.parts.items.map((part) => (
              <li
                key={part.name}
                className={`min-w-0 max-w-[340px] flex-[1_1_240px] rounded-xl p-5 ${part.mine ? "border-2 border-ac bg-acsoft" : "border border-line bg-surf"}`}
              >
                <p className={`${mono} mb-1 text-[12px] ${part.mine ? "text-ac" : "text-fg3"}`}>{part.owner}</p>
                <p className="mb-1 font-display text-lg font-semibold">{part.name}</p>
                <p className="text-[15px] text-fg2">{part.detail}</p>
              </li>
            ))}
          </ul>
          {study.parts.base ? (
            <div className="mt-4 flex flex-col items-center gap-2">
              <svg aria-hidden="true" width="24" height="36" viewBox="0 0 24 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-fg3">
                <path d="M12 2v30" />
                <path d="m6 26 6 6 6-6" />
              </svg>
              <div className="w-[300px] max-w-full rounded-xl border border-line bg-surf p-5">
                <p className="mb-1 font-display text-lg font-semibold">{study.parts.base.name}</p>
                <p className="text-[15px] text-fg2">{study.parts.base.detail}</p>
              </div>
            </div>
          ) : null}
        </section>

        <section className={`${wrap} flex flex-wrap gap-12 border-t border-line py-20`}>
          <div className="min-w-0 flex-[1_1_320px]">
            <h2 className="mb-3 font-display text-[32px] font-semibold tracking-[-0.03em]">{study.next.title}</h2>
            <p className="text-fg2">{study.next.intro}</p>
          </div>
          <ul className="min-w-0 flex-[1_1_420px] border-b border-line">
            {study.next.items.map((item) => (
              <li key={item.text} className="flex gap-3.5 border-t border-line py-4">
                <Icon name={item.icon} className="mt-1 size-5 shrink-0 text-ac" />
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${wrap} flex flex-wrap gap-4 border-t border-line py-16`}>
          <Link
            href={`/projetos/${study.nextCase.slug}`}
            className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5 rounded-xl border border-line p-7 text-fg transition-colors hover:border-fg3"
          >
            <span className={`${mono} text-fg3`}>{l.nextCase}</span>
            <span className="inline-flex items-center gap-2.5 font-display text-[22px] font-semibold">
              {study.nextCase.title}
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
          <Link
            href="/#contato"
            className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5 rounded-xl bg-ac p-7 text-onac transition-opacity hover:opacity-90"
          >
            <span className={mono}>{l.similar}</span>
            <span className="inline-flex items-center gap-2.5 font-display text-[22px] font-semibold">
              {l.talk}
              <ArrowRight className="size-5" aria-hidden="true" />
            </span>
          </Link>
        </section>
      </main>
      <SiteFooter content={content} />
    </>
  );
}
