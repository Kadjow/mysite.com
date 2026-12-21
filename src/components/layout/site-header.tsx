"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { Locale, SiteContent } from "@/i18n";

type SiteHeaderProps = {
  content: SiteContent;
  locale: Locale;
};

export function SiteHeader({ content, locale }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const { nav } = content;
  const items = [
    { label: nav.projects, href: "/#projetos" },
    { label: nav.howIWork, href: "/#como" },
    { label: nav.experience, href: "/#experiencia" },
    { label: nav.contact, href: "/#contato" },
  ];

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
    <header className="relative z-40">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-ac focus:px-4 focus:py-2 focus:text-onac"
      >
        {nav.skip}
      </a>
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-5 md:px-8 md:py-6">
        <Link href="/" className="flex min-h-11 items-center" aria-label="dag. · Diogo Arthur Gulhak">
          <Logo className="text-[26px]" />
        </Link>

        <nav aria-label={nav.mainNav} className="hidden items-center gap-7 text-[15px] font-medium md:flex">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="text-fg2 transition-colors hover:text-fg">
              {item.label}
            </Link>
          ))}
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
    </header>
  );
}
