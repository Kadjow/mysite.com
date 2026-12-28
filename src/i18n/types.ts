export type IconName =
  | "building"
  | "smartphone"
  | "layers"
  | "bot"
  | "chart"
  | "workflow"
  | "globe"
  | "server"
  | "sparkles"
  | "search"
  | "shield"
  | "users"
  | "compass"
  | "wifi"
  | "bell"
  | "repeat"
  | "lock"
  | "history"
  | "mic";

export type ProjectCategory = "web" | "mobile" | "ai" | "product" | "tools";

export type ProjectCard = {
  slug: string;
  categories: ProjectCategory[];
  icon: IconName;
  tag: string;
  title: string;
  problem: string;
  decision: string;
  delivery: string;
  /** Página de case disponível em /projetos/[slug]. */
  hasCase?: boolean;
  /** Página própria em /projetos/[slug], no lugar do case. */
  hasPage?: boolean;
  /** Demonstração ao vivo disponível. */
  demo?: { src: string; device: "browser" | "phone" };
  /** Repositório público, quando houver. */
  repo?: string;
};

export type CaseStudy = {
  slug: string;
  icon: IconName;
  tag: string;
  title: string;
  summary: string;
  meta: { label: string; value: string }[];
  status: string;
  demo?: {
    src: string;
    device: "phone" | "browser";
    title: string;
    intro: string;
    steps: string[];
    note: string;
  };
  image?: { src: string; alt: string; width: number; height: number; caption: string };
  problem: string;
  decision: string;
  delivery: string;
  parts: {
    title: string;
    intro: string;
    items: { owner: string; name: string; detail: string; mine?: boolean }[];
    base?: { name: string; detail: string };
  };
  next: { title: string; intro: string; items: { icon: IconName; text: string }[] };
  nextCase: { slug: string; title: string };
};

export type SiteContent = {
  metadata: { title: string; description: string; caseTitle: string };
  nav: {
    projects: string;
    howIWork: string;
    experience: string;
    contact: string;
    talk: string;
    openMenu: string;
    closeMenu: string;
    mainNav: string;
    language: string;
    toggleTheme: string;
    skip: string;
  };
  hero: {
    eyebrow: string;
    location: string;
    titleStart: string;
    titleAccent: string;
    subtitle: string;
    primary: string;
    secondary: string;
    proof: { icon: IconName; text: string }[];
    now: {
      label: string;
      role: string;
      company: string;
      availability: string;
      focusLabel: string;
      focus: string[];
    };
  };
  projects: {
    title: string;
    intro: string;
    labels: { problem: string; decision: string; delivery: string };
    viewCase: string;
    viewPage: string;
    viewDemo: string;
    liveDemo: string;
    more: string;
    viewCode: string;
    github: { title: string; text: string };
    items: ProjectCard[];
  };
  howIWork: {
    title: string;
    items: { icon: IconName; title: string; text: string }[];
  };
  experience: {
    title: string;
    items: { period: string; role: string; text: string; current?: boolean }[];
  };
  stack: { title: string; groups: { icon: IconName; label: string; items: string[] }[] };
  beyond: { title: string; items: { icon: IconName; title: string; text: string }[] };
  contact: {
    location: string;
    lead: string;
    phrases: string[];
    support: string;
    whatsapp: string;
    schedule: string;
    copy: string;
    copied: string;
    resume: string;
  };
  footer: { location: string };
  splash: { name: string };
  caseLabels: {
    back: string;
    code: string;
    role: string;
    status: string;
    problem: string;
    decision: string;
    delivery: string;
    demoBadge: string;
    fullscreen: string;
    nextCase: string;
    similar: string;
    talk: string;
    mine: string;
  };
  cases: Record<string, CaseStudy>;
  ui: {
    panel: {
      title: string;
      live: string;
      running: string;
      replay: string;
      stages: { title: string; detail: string; cmd: string }[];
    };
    filters: { label: string; all: string } & Record<ProjectCategory, string>;
    demo: { open: string; close: string; full: string; hint: string };
    palette: {
      trigger: string;
      title: string;
      placeholder: string;
      empty: string;
      groups: { navigate: string; projects: string; actions: string; links: string };
      copyEmail: string;
      copied: string;
      toggleTheme: string;
      switchLanguage: string;
      downloadResume: string;
      cookies: string;
      schedule: string;
      openDemo: string;
      top: string;
      footer: string;
    };
    progress: string;
    consent: { text: string; accept: string; decline: string; manage: string; label: string };
  };
};
