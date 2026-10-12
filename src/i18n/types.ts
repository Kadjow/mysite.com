import type { CapabilityId, SourceId } from "@/data/evidence";

type SectionCopy = {
  eyebrow: string;
  title: string;
  description?: string;
};

type Proof = {
  value: string;
  label: string;
  context: string;
};

type Capability = {
  title: string;
  description: string;
  items: string[];
};

export type ExperienceCopy = {
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export type EarlierExperienceCopy = {
  role: string;
  company: string;
  summary: string;
  takeaway: string;
};

export type SelectedProjectCopy = {
  name: string;
  meta: string;
  summary: string;
  problem?: string;
  built?: string;
  commands?: string[];
  myPart?: string;
  team?: string;
  decisions?: string[];
  learning?: string;
  status?: string;
  tags: string[];
};

export type LabProjectCopy = {
  name: string;
  description: string;
  tags: string[];
};

export type PrincipleCopy = {
  title: string;
  description: string;
  evidence: string;
  studying?: boolean;
};

export type CommunityCopy = {
  organization: string;
  role: string;
  period: string;
  summary: string;
};

export type SiteContent = {
  time: { months: string[]; present: string };
  site: {
    metadata: {
      title: string;
      description: string;
      keywords: string[];
    };
    brand: {
      shortName: string;
      fullName: string;
      subtitle: string;
    };
  };
  common: {
    person: {
      location: string;
    };
    actions: {
      contact: string;
      viewExperience: string;
    };
    accessibility: {
      toggleTheme: string;
      openMenu: string;
      closeMenu: string;
      primaryNavigation: string;
      skipToContent: string;
      homeLink: string;
    };
  };
  navigation: {
    items: {
      experience: string;
      capabilities: string;
      projects: string;
      thinking: string;
      about: string;
      contact: string;
    };
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    profilePhotoAlt: string;
    instrument: {
      caption: string;
      phases: { idea: string; build: string; release: string; evolve: string };
      pillars: Record<"web" | "mobile" | "product" | "ai", { label: string; destination: string }>;
      motion: { name: string; description: string; on: string; off: string };
    };
  };
  proofs: {
    ariaLabel: string;
    items: {
      publishedApps: Proof;
      whiteLabel: Proof;
      pages: Proof;
      devbox: Proof;
    };
  };
  experience: {
    labels: {
      current: string;
      case: string;
      context: string;
      challenges: string;
      actions: string;
      stack: string;
      takeaway: string;
      visitSite: string;
    };
    map: {
      caption: string;
      legendEngineering: string;
      legendOperations: string;
      now: string;
      /** Short proper names for the bars; the full company names stay in the cards. */
      names: Record<"gocoffee" | "marcondes" | "atlas" | "slingui" | "uniguacu", string>;
    };
    current: ExperienceCopy;
    atlas: {
      role: string;
      company: string;
      location: string;
      context: string;
      challenges: string[];
      actions: string[];
      stack: string[];
      diagram: {
        caption: string;
        base: string;
        /** `term` is rendered as an English span in pt-BR. */
        clients: { before: string; term: string; after: string };
        apps: string;
        pipeline: [string, string, string];
        tools: string;
      };
    };
    slingui: ExperienceCopy & {
      testimonial: {
        quote: string;
        author: string;
        authorTitle: string;
      };
    };
    earlier: {
      title: string;
      description: string;
      items: {
        marcondes: EarlierExperienceCopy;
        gocoffee: EarlierExperienceCopy;
      };
    };
  };
  evidenceSources: Record<SourceId, { name: string; short: string }>;
  capabilities: {
    labels: {
      evidence: string;
      deepening: string;
      matrixCaption: string;
      hasEvidence: string;
      noEvidence: string;
      /** Row names of the story-stage matrix (decorative; the text carries the full titles). */
      rows: Record<CapabilityId, string>;
    };
    items: {
      web: Capability;
      mobile: Capability;
      product: Capability;
      architecture: Capability;
    };
    deepening: Capability;
  };
  projects: {
    labels: {
      github: string;
      demo: string;
      problem: string;
      built: string;
      myPart: string;
      team: string;
      decisions: string;
      learning: string;
      status: string;
      labsTitle: string;
      labsDescription: string;
    };
    diagrams: {
      devbox: { caption: string; boundary: string };
      clawdex: {
        caption: string;
        agent: string;
        memory: string;
        human: string;
        read: string;
        mutation: string;
        free: string;
        states: { preview: string; waiting: string; confirmed: string; execute: string };
      };
    };
    selected: {
      devbox: SelectedProjectCopy;
      clawdex: SelectedProjectCopy;
      spark: SelectedProjectCopy;
      pdfTranscribe: SelectedProjectCopy;
    };
    labs: {
      postIa: LabProjectCopy;
      formApi: LabProjectCopy;
      sobControle: LabProjectCopy;
      gocoffeeLp: LabProjectCopy;
    };
  };
  thinking: {
    labels: {
      evidence: string;
      studying: string;
    };
    items: PrincipleCopy[];
  };
  about: {
    paragraphs: string[];
    quote: string;
    factsTitle: string;
    facts: Array<{
      label: string;
      value: string;
    }>;
  };
  community: {
    items: {
      devpr: CommunityCopy & { linkLabel: string };
      scouting: CommunityCopy;
    };
  };
  socialLinks: {
    labels: {
      linkedin: string;
      github: string;
      email: string;
      whatsapp: string;
    };
  };
  sections: {
    experience: SectionCopy;
    capabilities: SectionCopy;
    projects: SectionCopy;
    thinking: SectionCopy;
    about: SectionCopy;
    community: SectionCopy;
    finalCta: SectionCopy;
  };
  footer: {
    socialLinksAriaLabel: string;
  };
};
