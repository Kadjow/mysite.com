"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Command, Menu, X } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CommandPalette, OPEN_PALETTE_EVENT } from "@/components/interactive/command-palette";
import { cn } from "@/lib/utils";
import type { Locale, SiteContent } from "@/i18n";

type SiteHeaderProps = {
  content: SiteContent;
  locale: Locale;
};

export function SiteHeader({ content, locale }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const { nav } = content;
  const items = [
    { id: "projetos", label: nav.projects, href: "/#projetos" },
    { id: "como", label: nav.howIWork, href: "/#como" },
    { id: "experiencia", label: nav.experience, href: "/#experiencia" },
    { id: "contato", label: nav.contact, href: "/#contato" },
  ];
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = ["projetos", "como", "experiencia", "contato"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setCurrent(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || open ? "border-b border-line bg-bg/80 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-ac focus:px-4 focus:py-2 focus:text-onac"
      >
        {nav.skip}
      </a>
      <div
        className={cn(
          "mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 transition-[padding] duration-300 md:px-8",
          scrolled ? "py-3" : "py-5 md:py-6",
        )}
      >
        <Link href="/" className="flex min-h-11 items-center" aria-label="dag. · Diogo Arthur Gulhak">
          <Logo className="text-[26px]" />
        </Link>

        <nav aria-label={nav.mainNav} className="hidden items-center gap-7 text-[15px] font-medium md:flex">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current === item.id ? "true" : undefined}
              className={cn(
                "relative py-1 transition-colors hover:text-fg",
                current === item.id ? "text-fg" : "text-fg2",
              )}
            >
              {item.label}
              {current === item.id ? (
                <motion.span layoutId="nav-active" className="absolute inset-x-0 -bottom-0.5 h-px bg-ac" aria-hidden="true" />
              ) : null}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            aria-label={content.ui.palette.trigger}
            aria-keyshortcuts="Meta+K Control+K"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line px-2.5 font-mono text-[12px] text-fg3 transition-colors hover:border-fg3 hover:text-fg"
          >
            <Command className="size-3.5" aria-hidden="true" />K
          </button>
          <LanguageSwitcher currentLocale={locale} label={nav.language} />
          <ThemeToggle ariaLabel={nav.toggleTheme} />
          <Link
            href="/#contato"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-[18px] text-fg transition-colors hover:border-fg3"
          >
            {nav.talk}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
            aria-label={content.ui.palette.trigger}
            className="flex size-11 items-center justify-center rounded-lg text-fg2 hover:text-fg"
          >
            <Command className="size-[18px]" aria-hidden="true" />
          </button>
          <ThemeToggle ariaLabel={nav.toggleTheme} />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            className="flex size-11 items-center justify-center rounded-lg border border-line text-fg"
          >
            {open ? <X className="size-[22px]" aria-hidden="true" /> : <Menu className="size-[22px]" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="menu-mobile"
          aria-label={nav.mainNav}
          className="flex flex-col border-b border-line px-6 pb-6 text-[17px] font-medium md:hidden"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center border-b border-line text-fg"
            >
              {item.label}
            </Link>
          ))}
          <div className="flex min-h-14 items-center">
            <LanguageSwitcher currentLocale={locale} label={nav.language} />
          </div>
          <Link
            href="/#contato"
            onClick={() => setOpen(false)}
            className="mt-2 flex min-h-12 items-center justify-center rounded-lg bg-ac text-onac"
          >
            {nav.talk}
          </Link>
        </nav>
      ) : null}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-ac"
        style={{ scaleX: progress, opacity: scrolled ? 1 : 0 }}
      />
      <CommandPalette content={content} locale={locale} />
    </header>
  );
}
