import { ConsentManageButton } from "@/components/analytics/consent-banner";
import { GithubIcon, LinkedinIcon } from "@/components/brand/icon";
import { Logo } from "@/components/brand/logo";
import { links } from "@/data/social-links";
import type { SiteContent } from "@/i18n";

export function SiteFooter({ content }: { content: SiteContent }) {
  return (
    <footer className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line px-6 py-8 md:px-8">
      <span className="flex items-baseline gap-3">
        <Logo className="text-[22px]" />
        <span className="text-[15px] text-fg2">Diogo Arthur Gulhak</span>
      </span>
      <span className="flex items-center gap-2 text-fg3">
        <a href={links.linkedin} aria-label="LinkedIn" className="flex size-11 items-center justify-center hover:text-fg">
          <LinkedinIcon className="size-[18px]" />
        </a>
        <a href={links.github} aria-label="GitHub" className="flex size-11 items-center justify-center hover:text-fg">
          <GithubIcon className="size-[18px]" />
        </a>
        <span className="font-mono text-[13px]">{content.footer.location}</span>
        <ConsentManageButton label={content.ui.consent.manage} />
      </span>
    </footer>
  );
}
