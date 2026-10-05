import { SectionWrapper } from "@/components/layout/section-wrapper";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import type { SiteContent } from "@/i18n";

type ThinkingSectionProps = {
  content: SiteContent;
};

export function ThinkingSection({ content }: ThinkingSectionProps) {
  const { labels, items } = content.thinking;

  return (
    <SectionWrapper id="como-penso">
      <div className="thinking">
        <div className="thinking__heading">
          <Reveal>
            <SectionHeading {...content.sections.thinking} />
          </Reveal>
        </div>
        <ol className="thinking__list">
          {items.map((item, index) => (
            <Reveal as="li" key={item.title} index={index % 3} className={item.studying ? "is-studying" : undefined}>
              <span className="thinking__index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="thinking__body">
                <h3 className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl">{item.title}</h3>
                {item.studying ? <span className="thinking__studying">{labels.studying}</span> : null}
                <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                <p className="thinking__evidence">
                  <span>{labels.evidence}</span> {item.evidence}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </SectionWrapper>
  );
}
