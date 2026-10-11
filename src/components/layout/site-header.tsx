"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, MessageCircleMore, X } from "lucide-react";

import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Locale, SiteContent } from "@/i18n";

type SiteHeaderProps = {
  content: SiteContent;
  locale: Locale;
};

export function SiteHeader({ content, locale }: SiteHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const navItems = [
    { label: content.navigation.items.experience, href: "#experiencia" },
    { label: content.navigation.items.capabilities, href: "#capacidades" },
    { label: content.navigation.items.projects, href: "#projetos" },
    { label: content.navigation.items.thinking, href: "#como-penso" },
    { label: content.navigation.items.about, href: "#sobre" },
    { label: content.navigation.items.contact, href: "#contato" },
  ];
  const {
    openMenu: mobileMenuButtonLabel,
    closeMenu: mobileMenuCloseLabel,
    primaryNavigation: mobileNavigationLabel,
  } = content.common.accessibility;

  // Active section: one observer on every section of <main>; no layout reads on scroll. Sections the nav does not
  // point to (Hero, proofs, "beyond code") clear the state, so returning to the top never leaves a stale item.
  useEffect(() => {
    const navTargets = new Set(["#experiencia", "#capacidades", "#projetos", "#como-penso", "#sobre", "#contato"]);
    const sections = [...document.querySelectorAll<HTMLElement>("main section")];
    const inBand = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inBand.add(entry.target);
          else inBand.delete(entry.target);
        }
        const current = sections.find((section) => inBand.has(section));
        if (!current) return; // band between <main> and the footer: keep the last state
        const href = `#${current.id}`;
        setActiveHref(navTargets.has(href) ? href : null);
      },
      // A thin band around the middle of the viewport decides which section is "current".
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // The indicator is measured only when the active section (or the nav's width) changes, never on scroll.
  const measure = useCallback(() => {
    const link = activeHref ? navRef.current?.querySelector<HTMLAnchorElement>(`a[href="${activeHref}"]`) : null;
    setIndicator(link ? { x: link.offsetLeft, width: link.offsetWidth } : null);
  }, [activeHref]);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, locale]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const desktopMediaQuery = window.matchMedia("(min-width: 1024px)");

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopMediaQuery.addEventListener("change", handleDesktopChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopMediaQuery.removeEventListener("change", handleDesktopChange);
    };
  }, [isMobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative">
          {isMobileMenuOpen ? (
            <button
              type="button"
              aria-label={mobileMenuCloseLabel}
              className="fixed inset-0 z-10 bg-background/20 backdrop-blur-[1px] lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          ) : null}

          <div className="surface-card relative z-20 flex items-center justify-between rounded-full px-3 py-3 sm:px-5">
            <a
              href="#inicio"
              className="-mx-1.5 flex min-h-11 min-w-0 touch-manipulation items-center gap-2 rounded-full sm:gap-3 px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:mx-0 lg:min-h-0 lg:px-0"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
                DAG
              </span>
              {/* Below 25rem (400px) only the monogram shows; the name stays in the accessible name. */}
              <div className="min-w-0 max-[25rem]:sr-only">
                <p className="truncate text-sm font-semibold text-foreground">
                  {content.site.brand.shortName}
                </p>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {content.site.brand.subtitle}
                </p>
              </div>
              <span className="sr-only">
                {" — "}
                {content.common.accessibility.homeLink}
              </span>
            </a>

            <nav ref={navRef} className="relative hidden items-center gap-4 lg:flex xl:gap-6">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={activeHref === item.href ? "location" : undefined}
                  className="text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:text-foreground"
                >
                  {item.label}
                </a>
              ))}
              {indicator ? (
                <span
                  aria-hidden="true"
                  className="nav-indicator"
                  style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width }}
                />
              ) : null}
            </nav>

            <div className="flex shrink-0 items-center gap-1 sm:gap-3">
              <LanguageSwitcher
                currentLocale={locale}
                className="min-h-12 sm:min-h-0"
                buttonClassName="min-h-11 min-w-11 px-3 text-[0.72rem] sm:min-h-0 sm:min-w-0 sm:px-2.5 sm:text-[0.68rem]"
              />
              <ThemeToggle
                ariaLabel={content.common.accessibility.toggleTheme}
                className="size-11 sm:size-8"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className={cn(
                  "size-11 touch-manipulation rounded-full border-border/70 bg-background/70 backdrop-blur sm:size-9 lg:hidden",
                  isMobileMenuOpen && "bg-muted text-foreground",
                )}
                aria-label={
                  isMobileMenuOpen
                    ? mobileMenuCloseLabel
                    : mobileMenuButtonLabel
                }
                aria-controls="site-header-mobile-nav"
                aria-expanded={isMobileMenuOpen}
                onClick={() =>
                  setIsMobileMenuOpen((currentOpen) => !currentOpen)
                }
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </Button>
              <Button
                asChild
                className="hidden rounded-full px-5 xl:inline-flex"
              >
                <a href="#contato">
                  {content.common.actions.contact}
                  <MessageCircleMore />
                </a>
              </Button>
            </div>
          </div>

          {isMobileMenuOpen ? (
            <nav
              id="site-header-mobile-nav"
              aria-label={mobileNavigationLabel}
              className="surface-card absolute inset-x-0 top-[calc(100%+0.75rem)] z-30 overflow-hidden rounded-[1.75rem] px-3 py-3 shadow-lg shadow-black/10 lg:hidden"
            >
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={activeHref === item.href ? "location" : undefined}
                      className="flex min-h-11 items-center rounded-2xl px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted aria-[current=location]:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  );
}
