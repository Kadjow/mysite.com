"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import {
  ArrowRight,
  Briefcase,
  CalendarDays,
  Cookie,
  Check,
  Copy,
  CornerDownLeft,
  Download,
  Hash,
  Languages,
  MessageCircle,
  MoonStar,
  Play,
  Search,
} from "lucide-react";
import { useTheme } from "next-themes";

import { OPEN_CONSENT_EVENT } from "@/components/analytics/consent-banner";
import { GithubIcon, LinkedinIcon } from "@/components/brand/icon";
import { analytics } from "@/data/analytics";
import { resumeFor } from "@/data/profile";
import { links } from "@/data/social-links";
import type { Locale, SiteContent } from "@/i18n";
import { setLocaleCookie } from "@/i18n/set-locale";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export const OPEN_PALETTE_EVENT = "dag:open-palette";

type Item = {
  id: string;
  group: keyof SiteContent["ui"]["palette"]["groups"];
  label: string;
  icon: React.ReactNode;
  keywords?: string;
  run: () => void | Promise<void>;
};

const iconClass = "size-4 shrink-0";

export function CommandPalette({ content, locale }: { content: SiteContent; locale: Locale }) {
  const p = content.ui.palette;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [, startTransition] = useTransition();

  const goTo = useCallback(
    (hash: string) => {
      setOpen(false);
      if (pathname === "/") {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${hash}`);
      } else {
        router.push(`/#${hash}`);
      }
    },
    [pathname, router],
  );

  const items = useMemo<Item[]>(() => {
    const nav: Item[] = [
      { id: "inicio", label: p.top, keywords: "home inicio top" },
      { id: "projetos", label: content.nav.projects, keywords: "projects cases" },
      { id: "como", label: content.nav.howIWork, keywords: "process metodo" },
      { id: "experiencia", label: content.nav.experience, keywords: "trabalho jobs" },
      { id: "contato", label: content.nav.contact, keywords: "email contact" },
    ].map((n) => ({ ...n, group: "navigate", icon: <Hash className={iconClass} aria-hidden="true" />, run: () => goTo(n.id) }));

    // Mesma ordem dos projetos na home; cada case com demo ganha também o atalho da demo.
    const order = content.projects.items.map((item) => item.slug);
    const studies = Object.values(content.cases).sort((x, y) => order.indexOf(x.slug) - order.indexOf(y.slug));
    const cases: Item[] = studies.flatMap((study) => {
      const open: Item = {
        id: `case-${study.slug}`,
        group: "projects",
        label: study.title,
        keywords: `${study.tag} case`,
        icon: <Briefcase className={iconClass} aria-hidden="true" />,
        run: () => {
          setOpen(false);
          router.push(`/projetos/${study.slug}`);
        },
      };
      if (!study.demo) return [open];
      return [
        open,
        {
          id: `demo-${study.slug}`,
          group: "projects",
          label: `${p.openDemo}: ${study.title}`,
          keywords: `demo live ao vivo ${study.title}`,
          icon: <Play className={iconClass} aria-hidden="true" />,
          run: () => {
            setOpen(false);
            router.push(`/projetos/${study.slug}#demo`);
          },
        },
      ];
    });

    const actions: Item[] = [
      {
        id: "copy-email",
        group: "actions",
        label: copied ? p.copied : p.copyEmail,
        keywords: "email e-mail copiar copy",
        icon: copied ? <Check className={cn(iconClass, "text-ac")} aria-hidden="true" /> : <Copy className={iconClass} aria-hidden="true" />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(links.emailLabel);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            window.location.href = links.email;
          }
        },
      },
      {
        id: "theme",
        group: "actions",
        label: p.toggleTheme,
        keywords: "dark light tema escuro claro",
        icon: <MoonStar className={iconClass} aria-hidden="true" />,
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "language",
        group: "actions",
        label: p.switchLanguage,
        keywords: "idioma language english portugues",
        icon: <Languages className={iconClass} aria-hidden="true" />,
        run: () => {
          setOpen(false);
          startTransition(async () => {
            await setLocaleCookie(locale === "pt-BR" ? "en-US" : "pt-BR");
            router.refresh();
          });
        },
      },
      {
        id: "resume",
        group: "actions",
        label: p.downloadResume,
        keywords: "cv curriculo resume pdf",
        icon: <Download className={iconClass} aria-hidden="true" />,
        run: () => {
          setOpen(false);
          window.open(resumeFor(locale), "_blank", "noopener");
        },
      },
      {
        id: "schedule",
        group: "actions",
        label: p.schedule,
        keywords: "agenda agendar reunião meet call conversa horário",
        icon: <CalendarDays className={iconClass} aria-hidden="true" />,
        run: () => {
          setOpen(false);
          track("contact_click", { channel: "schedule" });
          window.open(links.schedule, "_blank", "noopener");
        },
      },
      ...(analytics.gtmId
        ? [
            {
              id: "cookies",
              group: "actions" as const,
              label: p.cookies,
              keywords: "cookies privacidade privacy lgpd consentimento",
              icon: <Cookie className={iconClass} aria-hidden="true" />,
              run: () => {
                setOpen(false);
                window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
              },
            },
          ]
        : []),
    ];

    const external: Item[] = [
      { id: "linkedin", label: "LinkedIn", href: links.linkedin, icon: <LinkedinIcon className={iconClass} /> },
      { id: "github", label: "GitHub", href: links.github, icon: <GithubIcon className={iconClass} /> },
      { id: "whatsapp", label: "WhatsApp", href: links.whatsapp, icon: <MessageCircle className={iconClass} aria-hidden="true" /> },
    ].map(({ href, ...rest }) => ({
      ...rest,
      group: "links" as const,
      run: () => {
        setOpen(false);
        window.open(href, "_blank", "noopener");
      },
    }));

    return [...nav, ...cases, ...actions, ...external];
  }, [content, p, goTo, router, copied, resolvedTheme, setTheme, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.keywords ?? ""}`.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").includes(q),
    );
  }, [items, query]);

  const reset = () => {
    setQuery("");
    setActive(0);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        reset();
        setOpen((value) => {
          if (!value) track("palette_open", { via: "shortcut" });
          return !value;
        });
      }
    };
    const onOpen = () => {
      reset();
      setOpen(true);
      track("palette_open", { via: "button" });
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = filtered[active];
      if (item) {
        track("palette_command", { command: item.id });
        void item.run();
      }
    }
  };

  const groups = (Object.keys(p.groups) as Item["group"][]).filter((g) => filtered.some((item) => item.group === g));

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-[71] w-[calc(100%-24px)] max-w-[580px] -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-surf shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <Dialog.Title className="sr-only">{p.title}</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-5 shrink-0 text-fg3" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKey}
              placeholder={p.placeholder}
              aria-label={p.placeholder}
              role="combobox"
              aria-expanded="true"
              aria-controls="palette-list"
              aria-activedescendant={filtered[active] ? `palette-${filtered[active].id}` : undefined}
              className="h-14 w-full bg-transparent text-base text-fg outline-none placeholder:text-fg3"
            />
            <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-fg3 sm:block">Esc</kbd>
          </div>

          <div ref={listRef} id="palette-list" role="listbox" aria-label={p.title} className="max-h-[52vh] overflow-y-auto p-2">
            {filtered.length === 0 ? <p className="px-3 py-8 text-center text-fg3">{p.empty}</p> : null}
            {groups.map((group) => (
              <div key={group} role="presentation" className="mb-1">
                <p role="presentation" className="px-3 pb-1 pt-2 font-mono text-[11px] uppercase tracking-wider text-fg3">
                  {p.groups[group]}
                </p>
                {filtered.map((item, index) =>
                  item.group === group ? (
                    <div
                      key={item.id}
                      id={`palette-${item.id}`}
                      data-index={index}
                      role="option"
                      aria-selected={index === active}
                      onMouseMove={() => setActive(index)}
                      onClick={() => {
                        track("palette_command", { command: item.id });
                        void item.run();
                      }}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-[15px]",
                        index === active ? "bg-acsoft text-fg" : "text-fg2",
                      )}
                    >
                      <span className={index === active ? "text-ac" : "text-fg3"}>{item.icon}</span>
                      <span className="flex-1 truncate">{item.label}</span>
                      {index === active ? (
                        item.group === "links" ? (
                          <ArrowRight className="size-4 -rotate-45 text-fg3" aria-hidden="true" />
                        ) : (
                          <CornerDownLeft className="size-4 text-fg3" aria-hidden="true" />
                        )
                      ) : null}
                    </div>
                  ) : null,
                )}
              </div>
            ))}
          </div>

          <p className="border-t border-line px-4 py-2.5 font-mono text-[11px] text-fg3">{p.footer}</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
