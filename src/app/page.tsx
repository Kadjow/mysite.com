import { HeroInstrument } from "@/components/hero/hero-instrument";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AboutSection } from "@/components/sections/about-section";
import { BeyondCodeSection } from "@/components/sections/beyond-code-section";
import { CapabilitiesSection } from "@/components/sections/capabilities-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { FinalCtaSection } from "@/components/sections/final-cta-section";
import { HeroSection } from "@/components/sections/hero-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { ProofSection } from "@/components/sections/proof-section";
import { ThinkingSection } from "@/components/sections/thinking-section";
import { StoryStage } from "@/components/story/story-stage";
import { StoryTrack } from "@/components/story/story-track";
import { getCurrentContent } from "@/i18n";

export default async function Home() {
  const { content, locale } = await getCurrentContent();

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-[radial-gradient(circle_at_top_left,oklch(0.86_0.11_190_/_0.12),transparent_40%),radial-gradient(circle_at_top_right,oklch(0.78_0.08_150_/_0.08),transparent_30%)] dark:bg-[radial-gradient(circle_at_top_left,oklch(0.7_0.14_250_/_0.1),transparent_40%),radial-gradient(circle_at_top_right,oklch(0.79_0.12_190_/_0.05),transparent_30%)]" />
      <a href="#conteudo" className="skip-link">
        {content.common.accessibility.skipToContent}
      </a>
      <SiteHeader content={content} locale={locale} />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <StoryTrack>
          <HeroSection
            content={content}
            stage={
              <StoryStage
                copy={{
                  map: content.experience.map,
                  atlas: content.experience.atlas.diagram,
                  pillars: content.hero.instrument.pillars,
                  rows: content.capabilities.labels.rows,
                  deepening: content.capabilities.labels.deepening,
                  sources: content.evidenceSources,
                  devbox: content.projects.diagrams.devbox,
                  commands: content.projects.selected.devbox.commands ?? [],
                  clawdex: content.projects.diagrams.clawdex,
                }}
              >
                <HeroInstrument content={content} />
              </StoryStage>
            }
          />
          <ProofSection content={content} />
          <ExperienceSection content={content} />
          <CapabilitiesSection content={content} />
          <ProjectsSection content={content} />
        </StoryTrack>
        <ThinkingSection content={content} />
        <AboutSection content={content} />
        <BeyondCodeSection content={content} />
        <FinalCtaSection content={content} />
      </main>
      <SiteFooter content={content} />
    </div>
  );
}
