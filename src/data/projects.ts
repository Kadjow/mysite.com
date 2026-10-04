import type { LabProjectCopy, SelectedProjectCopy, SiteContent } from "@/i18n";

type Tone = "cyan" | "emerald" | "violet" | "indigo";

export type SelectedProject = SelectedProjectCopy & {
  key: keyof SiteContent["projects"]["selected"];
  tone: Tone;
  featured: boolean;
  repoUrl?: string;
  demoUrl?: string;
};

export type LabProject = LabProjectCopy & {
  repoUrl: string;
};

const selectedConfigs = [
  {
    key: "devbox",
    tone: "cyan",
    featured: true,
    repoUrl: "https://github.com/Kadjow/DevBox",
  },
  {
    key: "clawdex",
    tone: "indigo",
    featured: true,
  },
  {
    key: "spark",
    tone: "emerald",
    featured: false,
    repoUrl: "https://github.com/BugMasters/Sistema_Vendas",
  },
  {
    key: "pdfTranscribe",
    tone: "violet",
    featured: false,
    repoUrl: "https://github.com/Kadjow/post_transcribe",
    demoUrl: "https://post-transcribe-web.vercel.app",
  },
] as const satisfies ReadonlyArray<Omit<SelectedProject, keyof SelectedProjectCopy>>;

const labConfigs = [
  { key: "postIa", repoUrl: "https://github.com/Kadjow/Post.IA" },
  { key: "formApi", repoUrl: "https://github.com/Kadjow/formAPI" },
  { key: "sobControle", repoUrl: "https://github.com/Kadjow/sobcontrole-app" },
  { key: "gocoffeeLp", repoUrl: "https://github.com/Kadjow/LP_gocoffeeCascavel" },
] as const satisfies ReadonlyArray<{
  key: keyof SiteContent["projects"]["labs"];
  repoUrl: string;
}>;

export function getSelectedProjects(content: SiteContent): SelectedProject[] {
  return selectedConfigs.map((config) => ({
    ...content.projects.selected[config.key],
    ...config,
  }));
}

export function getLabProjects(content: SiteContent): LabProject[] {
  return labConfigs.map(({ key, repoUrl }) => ({
    ...content.projects.labs[key],
    repoUrl,
  }));
}
