import type { SiteContent } from "../types";

export const ptBR: SiteContent = {
  metadata: {
    title: "Diogo Arthur Gulhak · Engenheiro de software",
    description:
      "Software que funciona no mundo real, não só na demo. Engenheiro de software com visão de produto: web, mobile e IA aplicada, do entendimento do problema até a produção.",
    caseTitle: "Case",
  },
  nav: {
    projects: "Projetos",
    howIWork: "Como eu trabalho",
    experience: "Experiência",
    contact: "Contato",
    talk: "Falar comigo",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu",
    mainNav: "Navegação principal",
    language: "Idioma",
    toggleTheme: "Alternar tema claro e escuro",
    skip: "Pular para o conteúdo",
  },
  hero: {
    eyebrow: "Diogo Arthur Gulhak · Engenheiro de software",
    location: "Cascavel, PR",
    titleStart: "Software que funciona no mundo real,",
    titleAccent: "não só na demo.",
    subtitle:
      "Sou Diogo Arthur Gulhak, engenheiro de software. Entendo o problema e construo a solução até ela estar nas mãos de quem usa.",
    primary: "Ver projetos",
    secondary: "Falar comigo",
    proof: [
      { icon: "smartphone", text: "4 apps publicados" },
      { icon: "layers", text: "3 marcas em 1 base de código" },
      { icon: "globe", text: "300+ páginas no ar" },
      { icon: "sparkles", text: "IA aplicada no dia a dia" },
    ],
    now: {
      label: "Agora",
      role: "Desenvolvedor de Sistemas Pleno",
      company: "UniScale · UNIGUAÇU",
      availability: "Aberto a oportunidades e projetos",
      focusLabel: "No dia a dia",
      focus: ["Arquitetura e integrações", "Web e mobile", "IA aplicada"],
    },
  },
  projects: {
    title: "Projetos",
    intro: "O problema, a decisão que tomei e o que foi entregue.",
    labels: { problem: "Problema", decision: "Decisão", delivery: "Entrega" },
    viewCase: "Ver case",
    viewDemo: "Ver demo ao vivo",
    liveDemo: "Demo ao vivo",
    github: { title: "Mais no GitHub", text: "Código, estudos e projetos em andamento." },
    items: [
      {
        slug: "uniscale",
        icon: "building",
        tag: "Plataforma institucional · 2026, atual",
        title: "UniScale · UNIGUAÇU",
        problem: "Um ecossistema digital crescendo rápido e sem padrão.",
        decision: "Sistemas que conversam entre si, com segurança e rastreio desde o início.",
        delivery: "Checkout com pagamento, site institucional e mais de 300 páginas padronizadas.",
      },
      {
        slug: "atlas",
        icon: "smartphone",
        tag: "Apps mobile · Edtech · 2024–2026",
        title: "Atlas",
        problem: "Cada rede de ensino queria um app com a própria marca.",
        decision: "Uma única base em Flutter, com a marca configurada por cliente.",
        delivery: "4 apps publicados nas lojas, para 3 marcas, com publicação automatizada.",
      },
      {
        slug: "slingui",
        icon: "layers",
        tag: "SaaS · Web · 2025–2026",
        title: "Slingui",
        problem: "Cada empresa cliente precisava ver a plataforma com a sua identidade.",
        decision: "Cores, logos e temas trocados por configuração, sem estilos fixos no código.",
        delivery: "Marca por cliente numa base só, com cadastro e troca de idioma mais estáveis.",
      },
      {
        slug: "project-flow",
        icon: "workflow",
        tag: "Produto web · Projeto autoral",
        title: "Project Flow",
        problem: "Documentação de projeto espalhada, sem ligação entre diagramas, status e decisões.",
        decision: "Um app que roda inteiro no navegador, sem conta nem servidor.",
        delivery: "Editor de mapas mentais, fluxos e arquitetura, com referências e histórico.",
        hasCase: true,
        hasDemo: true,
      },
      {
        slug: "clawdex",
        icon: "bot",
        tag: "IA aplicada · Projeto autoral",
        title: "ClawDex · PO Agent",
        problem: "Tarefas começando sem contexto e gerando retrabalho.",
        decision: "Um agente de IA que lê o backlog antes do time começar a desenvolver.",
        delivery: "Agente no Discord e no Linear que aponta o que está mal definido e sugere prioridades.",
      },
      {
        slug: "spark",
        icon: "chart",
        tag: "Produto completo · Em equipe",
        title: "Spark CRM",
        problem: "Vendedores e gestores trabalhando em ferramentas soltas.",
        decision: "App para quem vende, sistema desktop para quem gere e uma API no meio.",
        delivery: "CRM de ponta a ponta, agora sendo refeito para funcionar sem internet.",
        hasCase: true,
      },
    ],
  },
  howIWork: {
    title: "Como eu trabalho",
    items: [
      {
        icon: "search",
        title: "Entendo antes de construir",
        text: "Quem vai usar, onde vai rodar e o que precisa dar certo. Isso vem antes do código.",
      },
      {
        icon: "shield",
        title: "Feito para o mundo real",
        text: "Internet ruim, erro inesperado, muita gente usando ao mesmo tempo. O que eu entrego aguenta.",
      },
      {
        icon: "sparkles",
        title: "IA no dia a dia",
        text: "Uso IA para entender, planejar e construir mais rápido, e também dentro das soluções que entrego.",
      },
    ],
  },
  experience: {
    title: "Experiência",
    items: [
      {
        period: "2026 — hoje",
        role: "Desenvolvedor de Sistemas Pleno · UniScale / UNIGUAÇU",
        text: "Arquitetura, integrações e IA aplicada no ecossistema digital da instituição.",
        current: true,
      },
      {
        period: "2024 — 2026",
        role: "Software Engineer Mobile · Atlas",
        text: "Apps em Flutter usados todos os dias por alunos de redes de ensino.",
      },
      {
        period: "2025 — 2026",
        role: "Desenvolvedor Web · Slingui",
        text: "Plataforma SaaS em Angular com a marca de cada cliente.",
      },
      {
        period: "Antes do código",
        role: "Marketing e operação · Marcondes Comunicação, GoCoffee",
        text: "Tráfego pago, testes A/B e liderança de equipe. Por isso penso cada tela pensando no negócio.",
      },
    ],
  },
  stack: {
    title: "Stack",
    groups: [
      { icon: "globe", label: "Web", items: ["TypeScript", "React", "Next.js", "Angular"] },
      { icon: "smartphone", label: "Mobile", items: ["Flutter", "Dart", "Firebase"] },
      { icon: "server", label: "Back-end", items: ["Node.js", "Python", "FastAPI", "Docker", "CI/CD"] },
      { icon: "sparkles", label: "IA", items: ["LLMs", "Agentes", "MCP"] },
    ],
  },
  beyond: {
    title: "Além do código",
    items: [
      { icon: "users", title: "DevPR.", text: "Organizo encontros da comunidade de desenvolvedores do Paraná." },
      { icon: "compass", title: "Escotismo.", text: "Desde 2016, com o título de Escoteiro da Pátria." },
    ],
  },
  contact: {
    titleStart: "Tem algo que precisa funcionar de verdade?",
    titleAccent: "Vamos conversar.",
    text: "Aberto a oportunidades e a projetos.",
    resume: "Baixar currículo",
  },
  footer: { location: "Cascavel, PR · devdag.com.br" },
  splash: { name: "Diogo Arthur Gulhak" },
  caseLabels: {
    back: "Todos os projetos",
    role: "Meu papel",
    status: "Status",
    problem: "Problema",
    decision: "Decisão",
    delivery: "Entrega",
    demoBadge: "Demonstração ao vivo",
    fullscreen: "Abrir em tela cheia",
    nextCase: "Próximo case",
    similar: "Tem um projeto parecido?",
    talk: "Vamos conversar",
    mine: "Minha parte",
  },
  cases: {
    "project-flow": {
      slug: "project-flow",
      icon: "workflow",
      tag: "Produto web · Projeto autoral",
      title: "Project Flow",
      summary:
        "Uma central visual para organizar e documentar projetos: mapas mentais, fluxogramas, UML e arquitetura, com status, dependências e histórico.",
      meta: [
        { label: "Meu papel", value: "Produto, design e desenvolvimento" },
        { label: "Stack", value: "React, TypeScript, React Flow, Dexie, Zustand, Vite" },
        { label: "Dados", value: "Só no navegador (IndexedDB), com backup em JSON" },
      ],
      status: "Demo ao vivo",
      demo: {
        src: "/demos/flow",
        device: "browser",
        title: "Teste você mesmo",
        intro: "A demo é o app completo, rodando aqui no seu navegador.",
        steps: [
          "Digite um nome e crie um projeto: ele já vem com um mapa mental.",
          "Abra o mapa: Tab cria um filho, Enter cria um irmão.",
          "Crie um segundo diagrama e ligue um nó a ele.",
        ],
        note: "Nada sai do seu navegador: os dados ficam só neste dispositivo e somem se você limpar os dados do site.",
      },
      problem:
        "Mapas, fluxos e decisões de um projeto ficavam em ferramentas diferentes, sem ligação entre si e sem histórico.",
      decision:
        "Um app que roda inteiro no navegador, sem conta e sem servidor, com os dados no próprio dispositivo e backup versionado em JSON.",
      delivery:
        "Editor visual com mapas mentais, fluxos e arquitetura, referências entre diagramas, desfazer e refazer, exportação PNG e proteção contra edição em duas abas.",
      parts: {
        title: "Como as partes conversam",
        intro: "Não existe backend: tudo acontece no navegador de quem usa.",
        items: [
          { owner: "Interface", name: "Editor visual", detail: "React Flow · nós, conexões e mapa mental", mine: true },
          { owner: "Estado", name: "Store", detail: "Zustand · desfazer, refazer e autosave" },
          { owner: "Validação", name: "Esquemas", detail: "Zod · backup versionado e conferido" },
        ],
        base: { name: "IndexedDB", detail: "Dexie · dados só neste dispositivo" },
      },
      next: {
        title: "Decisões que fazem diferença",
        intro: "Detalhes que não aparecem na demo, mas evitam perda de trabalho.",
        items: [
          { icon: "lock", text: "Sem conta e sem servidor: nada sai do navegador de quem usa." },
          { icon: "history", text: "Autosave com histórico, e edição em duas abas vira conflito explícito, nunca sobrescrita silenciosa." },
          { icon: "repeat", text: "Backup e importação em JSON, validados e versionados." },
        ],
      },
      nextCase: { slug: "spark", title: "Spark CRM" },
    },
    spark: {
      slug: "spark",
      icon: "chart",
      tag: "Produto completo · Em equipe · Projeto acadêmico",
      title: "Spark CRM",
      summary:
        "Um CRM de vendas com app para quem vende, sistema desktop para quem gere e uma API no meio.",
      meta: [
        { label: "Meu papel", value: "App mobile em Flutter" },
        { label: "Equipe", value: "Carlos Eduardo Menegassi (desktop) e Saymon Carneiro de Bastiani (API)" },
        { label: "Stack", value: "Flutter, MobX, Supabase, Python, C# WPF" },
      ],
      status: "Em reconstrução",
      problem:
        "Vendedores registravam vendas em lugares diferentes, e o gestor não tinha uma visão única do time.",
      decision:
        "Separar por quem usa: app para a rua, desktop para a gestão e uma API como única porta para o banco.",
      delivery:
        "Cadastro de clientes, vendas que funcionam sem internet e um painel de vendas, estoque e equipe.",
      parts: {
        title: "Como as partes conversam",
        intro: "Nenhum app fala direto com o banco de vendas. Tudo passa pela API, que valida e trata os dados.",
        items: [
          { owner: "Minha parte", name: "App mobile", detail: "Flutter · para quem vende", mine: true },
          { owner: "Saymon", name: "API", detail: "Python · valida e trata os dados" },
          { owner: "Carlos", name: "Desktop", detail: "C# WPF · para quem gere" },
        ],
        base: { name: "Banco de dados", detail: "Supabase · clientes, vendas, estoque" },
      },
      next: {
        title: "O que estou refazendo",
        intro: "Voltei ao Spark com mais experiência. O app mobile está sendo reconstruído do zero, e uma demo ao vivo está em preparação.",
        items: [
          { icon: "wifi", text: "Funcionar sem internet de verdade, com sincronização segura." },
          { icon: "bell", text: "Notificações para o vendedor." },
          { icon: "repeat", text: "Desktop em .NET MAUI e API em C#, numa stack só." },
        ],
      },
      nextCase: { slug: "project-flow", title: "Project Flow" },
    },
  },
};
