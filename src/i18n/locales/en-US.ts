import type { SiteContent } from "../types";

export const enUS = {
  time: {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    present: "present",
  },
  site: {
    metadata: {
      title: "Diogo Arthur Gulhak | Software Engineer",
      description:
        "Diogo Arthur Gulhak is a Software Engineer building web and mobile products that run in production: published apps, multi-tenant SaaS, and system integrations.",
      keywords: [
        "Diogo Arthur Gulhak",
        "Software Engineer",
        "web",
        "mobile",
        "Flutter",
        "Angular",
        "Next.js",
        "TypeScript",
        "Product Engineering",
      ],
    },
    brand: {
      shortName: "Diogo Gulhak",
      fullName: "Diogo Arthur Gulhak",
      subtitle: "Software Engineer",
    },
  },
  common: {
    person: {
      location: "Cascavel, Brazil",
    },
    actions: {
      contact: "Let's talk",
      viewExperience: "View experience",
    },
    accessibility: {
      toggleTheme: "Toggle theme",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      primaryNavigation: "Primary navigation",
      skipToContent: "Skip to content",
      homeLink: "home",
    },
  },
  navigation: {
    items: {
      experience: "Experience",
      capabilities: "Capabilities",
      projects: "Projects",
      thinking: "How I think",
      about: "About",
      contact: "Contact",
    },
  },
  hero: {
    badge: "Software Engineer · Web & Mobile",
    title:
      "I build web and mobile products that reach production and keep evolving after launch.",
    subtitle:
      "I've built mobile apps, SaaS products, and integrations between systems — from implementation to release. I approach engineering with product, evolution, and maintenance in mind. Right now I'm deepening my work in applied AI and developer tooling.",
    profilePhotoAlt: "Professional photo of Diogo Arthur Gulhak",
    instrument: {
      caption:
        "Work cycle: idea, build, release and evolve, applied to web, mobile, product and AI.",
      phases: { idea: "idea", build: "build", release: "release", evolve: "evolve" },
      pillars: {
        web: { label: "Web", destination: "see experience at UNIGUAÇU" },
        mobile: { label: "Mobile", destination: "see experience at Atlas" },
        product: { label: "Product", destination: "see Product Engineering capability" },
        ai: { label: "AI", destination: "see the ClawDex project" },
      },
      motion: { name: "Motion", description: "ambient animation", on: "ON", off: "OFF" },
    },
  },
  proofs: {
    ariaLabel: "Quick proof",
    items: {
      publishedApps: {
        value: "4",
        label: "published apps",
        context: "Play Store and App Store · Atlas",
      },
      whiteLabel: {
        value: "3",
        label: "white-label operations",
        context: "A single codebase · Atlas",
      },
      pages: {
        value: "300+",
        label: "pages in operation",
        context: "Maintenance and evolution · UNIGUAÇU",
      },
      devbox: {
        value: "DevBox v1.0.0",
        label: "open source CLI",
        context: "Developer Tooling",
      },
    },
  },
  experience: {
    labels: {
      current: "Current",
      case: "Case",
      context: "Context",
      challenges: "Challenges",
      actions: "What I did",
      results: "Outcome",
      stack: "Stack",
      takeaway: "What I carry",
      visitSite: "uniscale.tec.br",
    },
    map: {
      caption: "Career timeline: real periods, with overlapping roles shown in parallel lanes.",
      legendEngineering: "Engineering",
      legendOperations: "Operations and marketing",
      now: "now",
      names: { gocoffee: "Go Coffee", marcondes: "Marcondes", atlas: "Atlas", slingui: "Slingui", uniguacu: "UNIGUAÇU" },
    },
    current: {
      role: "Systems and Applications Developer (Mid-level)",
      company: "Faculdade UNIGUAÇU · UniScale",
      location: "Cascavel, Brazil · on-site",
      summary:
        "I'm part of the UniScale team, which organizes processes, integrates systems, and builds custom digital solutions.",
      highlights: [
        "Delivered the UniScale website, from development to launch.",
        "Built a dynamic checkout integrated with a payment gateway, covering the flow end to end.",
        "Build integrations between systems that previously ran in isolation, using Next.js, React, Node.js, and Prisma.",
        "Maintain and evolve a portfolio of 300+ institutional pages (HTML/CSS/JS, WordPress, and Webflow), standardizing structure across projects.",
      ],
      stack: [
        "Next.js",
        "React",
        "Node.js",
        "Angular",
        "Prisma",
        "Python (FastAPI)",
        "PHP",
        "Docker",
      ],
    },
    atlas: {
      role: "Software Engineer (Mobile Flutter)",
      company: "Atlas",
      location: "Remote",
      context:
        "Edtech. Mobile apps used daily by students in school networks, within an ecosystem that had to serve different clients.",
      challenges: [
        "Serve 3 clients, each with its own visual identity and configuration, without multiplying the codebase.",
        "Take apps from scratch to approval on the Play Store and App Store.",
        "Keep OAuth/OIDC authentication and sessions reliable in production.",
        "Make releases repeatable for internal distribution and the stores.",
      ],
      actions: [
        "Implemented the white-label / multi-tenant flow: one codebase, with branding and configuration per client.",
        "Structured the app as a modular architecture, with independent modules to reduce coupling and evolve the product safely.",
        "Integrated REST APIs with OAuth/OIDC, session flow, and error and state handling.",
        "Automated build, testing, and distribution with CodeMagic and GitHub Actions.",
        "Implemented push notifications (FCM), permissions, and WebView.",
        "Worked with UX/UI to refine screens, flows, and components.",
        "Also contributed Angular/TypeScript screens and QA routines, creating a UI pattern that fixed a recurring z-index problem.",
      ],
      results: [
        "4 apps published on the Play Store and App Store.",
        "3 clients running on the same white-label codebase.",
        "Automated build, testing, and distribution.",
      ],
      stack: [
        "Flutter",
        "Dart",
        "OAuth/OIDC",
        "Firebase/FCM",
        "CodeMagic",
        "GitHub Actions",
        "Modular architecture",
      ],
      diagram: {
        caption:
          "White label at Atlas: one codebase serving 3 clients; 4 apps published on the Play Store and the App Store; build, tests and distribution automated with CodeMagic and GitHub Actions.",
        base: "1 codebase",
        clients: { before: "3 ", term: "white-label", after: " clients" },
        apps: "4 published apps",
        pipeline: ["build", "tests", "distribution"],
        tools: "CodeMagic · GitHub Actions",
      },
    },
    slingui: {
      role: "Web Developer (Angular)",
      company: "Slingui",
      location: "Part-time, remote",
      summary:
        "Multi-tenant edtech SaaS for language schools, working on critical flows such as onboarding, authentication, and navigation.",
      highlights: [
        "Dynamic white-label per organization (colors, logos, and themes) on a single codebase.",
        "Design tokens with CSS variables / mat-sys replacing hardcoded styles.",
        "Refactored complex screens such as onboarding and the hero.",
        "i18n with language and route switching without unnecessary reloads.",
        "Visual feedback states for exercises and multiple-choice questions.",
        "Fixes for rendering, state, and DOM manipulation issues.",
      ],
      stack: ["Angular", "TypeScript", "Design tokens", "i18n", "Multi-tenant"],
      testimonial: {
        quote:
          "Tive o prazer de trabalhar com o Diogo no time de desenvolvimento da Slingui, onde sua contribuição foi fundamental. Além de ser um desenvolvedor muito competente, ele se destaca pela excelente comunicação e pelo otimismo constante, qualidades que elevam o espírito da equipe. É um profissional dedicado e pronto para encarar qualquer desafio.",
        author: "Thiago Saraiva",
        authorTitle: "Founder and CEO of Slingui · direct manager (original in Portuguese)",
      },
    },
    earlier: {
      title: "Before engineering",
      description: "Experiences that shaped how I work.",
      items: {
        marcondes: {
          role: "Traffic Manager",
          company: "Marcondes Comunicação",
          summary:
            "Google Ads and Meta Ads campaigns, Google Analytics, A/B tests on ads and landing pages, WordPress adjustments.",
          takeaway:
            "I think of every screen as part of a funnel: where users come from, where they get stuck, and what the metrics will show next.",
        },
        gocoffee: {
          role: "Barista",
          company: "Go Coffee",
          summary:
            "Ran morning operations, trained baristas, managed inventory, and served customers.",
          takeaway:
            "Hands-on organization, communication, and leadership, in direct contact with customers.",
        },
      },
    },
  },
  evidenceSources: {
    uniguacu: { name: "UNIGUAÇU", short: "UNIGUAÇU" },
    atlas: { name: "Atlas", short: "Atlas" },
    slingui: { name: "Slingui", short: "Slingui" },
    marcondes: { name: "Marcondes", short: "Marcondes" },
    devbox: { name: "DevBox", short: "DevBox" },
    clawdex: { name: "ClawDex", short: "ClawDex" },
    spark: { name: "Spark", short: "Spark" },
    pdfTranscribe: { name: "PDF Transcribe", short: "PDF Transcribe" },
    formApi: { name: "formAPI", short: "formAPI" },
    postIa: { name: "Post.IA", short: "Post.IA" },
    unipds: { name: "Graduate program in Applied AI Engineering (UNIPDS, in progress)", short: "UNIPDS program" },
  },
  capabilities: {
    labels: {
      evidence: "Where it shows",
      deepening: "Deepening",
      matrixCaption: "Evidence matrix: where each capability shows",
      hasEvidence: "evidence",
      noEvidence: "no evidence",
    },
    items: {
      web: {
        title: "Web Engineering",
        description:
          "Web apps and multi-tenant SaaS, system integrations, checkout, design tokens, and i18n.",
        items: ["TypeScript", "Angular", "React", "Next.js", "Node.js", "Prisma"],
      },
      mobile: {
        title: "Mobile Engineering",
        description:
          "Flutter apps from structure to store release: authentication, push, permissions, and white-label.",
        items: ["Flutter", "Dart", "Firebase/FCM", "CodeMagic"],
      },
      product: {
        title: "Product Engineering",
        description:
          "Critical flows (onboarding, authentication, checkout), white-label as a business requirement, and decisions guided by funnel and user behavior.",
        items: ["Onboarding", "Authentication", "Checkout", "White-label", "Funnel"],
      },
      architecture: {
        title: "Architecture & Delivery",
        description:
          "Modular architecture, a single multi-brand codebase, CI/CD, and reproducible environments.",
        items: ["OAuth/OIDC", "REST", "GraphQL", "GitHub Actions", "Docker"],
      },
    },
    deepening: {
      title: "AI Engineering & Developer Tooling",
      description:
        "An area I'm actively deepening: agents connected to real tools, LLMs applied to products, and tools that improve the developer experience.",
      items: ["Agents", "LLMs", "OpenClaw", "CLI", "Docker"],
    },
  },
  projects: {
    labels: {
      github: "GitHub",
      demo: "Demo",
      problem: "Problem",
      built: "What I built",
      myPart: "My part",
      team: "Team",
      decisions: "Decisions",
      learning: "Lesson",
      status: "Status",
      labsTitle: "Labs",
      labsDescription: "Smaller studies and experiments.",
    },
    diagrams: {
      devbox: {
        caption:
          "DevBox main flow: inspect, plan, init and up; doctor, fidelity, down and reset as auxiliary commands. The flow never crosses the production boundary: DevBox does not connect to production.",
        boundary: "production",
      },
      clawdex: {
        caption:
          "ClawDex: the agent takes requests from Discord and reads and writes Linear via GraphQL, keeping memory of phase, goal, risks and briefing. Reads flow freely; mutations go through a preview, wait for explicit human confirmation, and only then execute.",
        agent: "agent",
        memory: "memory: phase · goal · risks · briefing",
        human: "human",
        read: "read",
        mutation: "mutation",
        free: "free",
        states: { preview: "preview", waiting: "waiting for human", confirmed: "confirmed", execute: "execute" },
      },
    },
    selected: {
      devbox: {
        name: "DevBox",
        meta: "Open source CLI · v1.0.0 · MIT · 2026",
        summary:
          "Reads a repository, understands its stack, and generates a safe local development environment.",
        problem:
          "Getting a project running locally usually depends on outdated docs and trial and error.",
        built:
          "A CLI that inspects the repository, shows what it found and what it will create, and only then builds the environment in Docker: app, database, migrations, seed, and local sandboxes for email, storage, and cache when the project needs them.",
        commands: ["inspect", "plan", "init", "up", "doctor", "fidelity", "down", "reset"],
        decisions: [
          "Never connects to production or reads production data.",
          "Doesn't copy values from .env or make up credentials.",
          "Every detection carries evidence, and every refusal names its cause.",
          "When it can't prove something, it says so instead of guessing.",
          "V1 scope is deliberately narrow: Next.js + Prisma + PostgreSQL.",
        ],
        status:
          "v1.0.0, tested on Windows with Docker Desktop. Not yet published to npm.",
        tags: ["TypeScript", "Node.js", "Docker", "Vitest"],
      },
      clawdex: {
        name: "ClawDex — AI Product Owner Agent",
        meta: "Personal project · advanced working prototype",
        summary: "An agent that validates context and backlog before execution.",
        problem:
          "A lot of product decisions are made on gut feeling: tasks without context, a misaligned backlog, and shifting priorities turn into rework.",
        built:
          "An agent built on OpenClaw, used through Discord and connected to Linear via GraphQL. It keeps a memory of the project context (phase, goals, risks, and brief), cross-checks it against existing tasks, flags what is poorly defined or misaligned, and suggests priorities and next steps.",
        decisions: [
          "Read-only operations are kept separate from mutations.",
          "Every critical change follows preview → explicit confirmation → execution.",
          "The agent doesn't replace the PO: it adds a validation point before development.",
        ],
        learning: "AI doesn't organize a messy project — it exposes the mess faster.",
        tags: ["OpenClaw", "Node.js", "Discord", "Linear", "GraphQL", "LLM"],
      },
      spark: {
        name: "Spark — Sales CRM",
        meta: "Academic team project · Univel · 2025",
        summary:
          "A CRM with three integrated parts: mobile for day-to-day sales, desktop for management, and an API connecting the data.",
        myPart:
          "The Flutter mobile app: authentication, customer registration, sales flow, and offline support, focusing on architecture, code organization, API integration, and reusable components.",
        team: "The C#/WPF desktop app and the Python API with Supabase were built by the other team members.",
        tags: ["Flutter", "Dart", "REST"],
      },
      pdfTranscribe: {
        name: "PDF Transcribe",
        meta: "Personal project in real use",
        summary:
          "Built to help someone close to me study from PDFs and images.",
        problem:
          "Studying from PDFs and images that are hard to access or transcribe takes a lot of time.",
        built:
          "PDF upload, page extraction, thumbnails, OCR, and text review, in a monorepo with a web front end and an API.",
        tags: ["React", "FastAPI", "Python", "Tesseract (OCR)", "PyMuPDF"],
      },
    },
    labs: {
      postIa: {
        name: "Post.IA",
        description: "MVP that turns a brief into posts using a local LLM (Ollama).",
        tags: ["Next.js", "LLM"],
      },
      formApi: {
        name: "formAPI",
        description:
          "Flutter app with MVVM + Riverpod, pagination, local cache, and unit and widget tests.",
        tags: ["Flutter", "Riverpod"],
      },
      sobControle: {
        name: "SobControle",
        description:
          "React Native + TypeScript app with JWT authentication and protected routes.",
        tags: ["React Native", "JWT"],
      },
      gocoffeeLp: {
        name: "GoCoffee LP",
        description: "Angular landing page focused on visual storytelling and UI.",
        tags: ["Angular", "SCSS"],
      },
    },
  },
  thinking: {
    labels: {
      evidence: "Where it shows",
      studying: "Studying",
    },
    items: [
      {
        title: "Most problems start before the code.",
        description:
          "Decisions nobody wrote down, tasks without context, and a misaligned backlog come back later as rework. That's why definition comes before execution.",
        evidence: "ClawDex · documented decisions in DevBox",
      },
      {
        title: "If you can't prove it, don't make it up.",
        description:
          "Whether it's a tool, an agent, or an estimate: without evidence, the system should say so instead of filling the gap with assumptions.",
        evidence: "DevBox",
      },
      {
        title: "Variation is configuration, not copies.",
        description:
          "The same product for different brands calls for a single codebase, with branding and themes treated as configuration.",
        evidence: "Atlas (3 clients) · Slingui (white-label per organization)",
      },
      {
        title: "Standardizing early costs less than fixing late.",
        description:
          "Design tokens, centralized copy, z-index layers: details nobody sees that prevent rework as the product grows.",
        evidence: "Slingui · Atlas",
      },
      {
        title: "Every interface is part of a funnel.",
        description:
          "Each screen has a before and an after: where the user comes from, where they get stuck, and what the metrics will show.",
        evidence: "Marcondes · checkout at UNIGUAÇU",
      },
      {
        title: "Useful agents must stay predictable when something goes wrong.",
        description:
          "Getting an agent to work in a demo is easy. In production it needs controlled retries, idempotent operations, recoverable state, and observable execution — and critical actions go through human confirmation.",
        evidence: "ClawDex (preview → confirmation) · Applied AI Engineering program",
        studying: true,
      },
    ],
  },
  about: {
    paragraphs: [
      "Today I work as a Systems and Applications Developer (Mid-level) at Faculdade UNIGUAÇU, on the UniScale team, building web applications, integrations between systems, and checkout flows.",
      "Before engineering, I worked in operations — running the morning shift at a coffee shop and training the team — and in paid traffic, reading funnels, metrics, and A/B tests. That's where I learned to pay attention to the person on the other side of the screen.",
      "At Atlas, mobile became a central part of my professional work: I shipped Flutter apps used daily by students and learned to care for architecture, white-label, and releases. In parallel, at Slingui, I worked on a multi-tenant Angular SaaS with design tokens and i18n. At UNIGUAÇU, my scope expanded to web, integrations, and maintenance at scale.",
      "I enjoy building products that serve more than one client, critical flows like authentication and checkout, and tools that take manual work off people's plates — from a CLI that sets up environments to an agent that validates a backlog.",
      "Now I'm deepening my work in applied AI engineering, with a graduate program in progress and my own projects with agents.",
    ],
    quote:
      "I don't like building screens just for the sake of it. I like to understand what's behind the problem, organize the ideas, and turn them into something simple, functional, and well thought out.",
    factsTitle: "At a glance",
    facts: [
      {
        label: "Education",
        value:
          "Associate degree in Systems Analysis and Development · Univel · 2023–2025 (completed)",
      },
      {
        label: "Graduate program",
        value: "Applied Artificial Intelligence Engineering · UNIPDS · 2026–2027 (in progress)",
      },
      {
        label: "Languages",
        value: "Portuguese (native) · English (intermediate)",
      },
      {
        label: "Based in",
        value: "Cascavel, Brazil",
      },
    ],
  },
  community: {
    items: {
      devpr: {
        organization: "DevParaná",
        role: "Community Manager (volunteer)",
        period: "Feb 2025 – present",
        summary:
          "I help organize the community's events, from promotion to welcoming attendees and on-site support, including DevPR Conference 2025.",
        linkLabel: "devpr.org",
      },
      scouting: {
        organization: "Grupo Escoteiro Aldeia Verde",
        role: "Scouting",
        period: "since 2016",
        summary:
          "Earned the Escoteiro da Pátria award. A school of responsibility, planning, and group decision-making.",
      },
    },
  },
  socialLinks: {
    labels: {
      linkedin: "LinkedIn",
      github: "GitHub",
      email: "Email",
      whatsapp: "WhatsApp",
    },
  },
  sections: {
    experience: {
      eyebrow: "Experience",
      title: "Software in production, across different contexts.",
      description:
        "From published mobile apps to multi-tenant SaaS and integrations between systems.",
    },
    capabilities: {
      eyebrow: "Capabilities",
      title: "What I build — and where it shows.",
    },
    projects: {
      eyebrow: "Projects",
      title: "Selected work",
      description:
        "Personal and academic projects, each with its problem, decisions, and actual status.",
    },
    thinking: {
      eyebrow: "How I think",
      title: "How I think about engineering and product",
    },
    about: {
      eyebrow: "About",
      title: "A path that started far from code.",
    },
    community: {
      eyebrow: "Beyond code",
      title: "Community and personal growth",
    },
    finalCta: {
      eyebrow: "Contact",
      title: "Let's talk",
      description:
        "Open to good opportunities on product teams, interesting projects, collaborations, and technical conversations — about web, mobile, architecture, or applied AI. Community and events are always welcome topics too.",
    },
  },
  footer: {
    socialLinksAriaLabel: "Social links",
  },
} satisfies SiteContent;
