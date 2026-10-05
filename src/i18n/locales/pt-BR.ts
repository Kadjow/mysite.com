import type { SiteContent } from "@/i18n/types";

export const ptBR = {
  time: {
    months: ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."],
    present: "atual",
  },
  site: {
    metadata: {
      title: "Diogo Arthur Gulhak | Software Engineer",
      description:
        "Diogo Arthur Gulhak é Software Engineer com experiência em produtos web e mobile em produção: apps publicados, SaaS multi-tenant e integrações entre sistemas.",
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
      location: "Cascavel-PR",
    },
    actions: {
      contact: "Vamos conversar",
      viewExperience: "Ver experiência",
    },
    accessibility: {
      toggleTheme: "Alternar tema",
      openMenu: "Abrir menu",
      closeMenu: "Fechar menu",
      primaryNavigation: "Navegação principal",
      skipToContent: "Pular para o conteúdo",
      homeLink: "início",
    },
  },
  navigation: {
    items: {
      experience: "Experiência",
      capabilities: "Capacidades",
      projects: "Projetos",
      thinking: "Como penso",
      about: "Sobre",
      contact: "Contato",
    },
  },
  hero: {
    badge: "Software Engineer · Web & Mobile",
    title:
      "Construo produtos web e mobile que chegam em produção e continuam evoluindo depois dela.",
    subtitle:
      "Tenho experiência construindo aplicações mobile, SaaS e integrações entre sistemas — da implementação ao release. Trabalho com engenharia olhando também para produto, evolução e manutenção. Hoje aprofundo minha atuação em IA aplicada e developer tooling.",
    profilePhotoAlt: "Foto profissional de Diogo Arthur Gulhak",
    instrument: {
      caption:
        "Ciclo de trabalho: ideia, build, release e evolução, aplicado a web, mobile, produto e IA.",
      phases: { idea: "ideia", build: "build", release: "release", evolve: "evolução" },
      pillars: {
        web: { label: "Web", destination: "ver experiência na UNIGUAÇU" },
        mobile: { label: "Mobile", destination: "ver experiência na Atlas" },
        product: { label: "Produto", destination: "ver capacidade de Product Engineering" },
        ai: { label: "IA", destination: "ver projeto ClawDex" },
      },
      motion: { name: "Motion", description: "animação ambiente", on: "ON", off: "OFF" },
    },
  },
  proofs: {
    ariaLabel: "Provas rápidas",
    items: {
      publishedApps: {
        value: "4",
        label: "apps publicados",
        context: "Play Store e App Store · Atlas",
      },
      whiteLabel: {
        value: "3",
        label: "operações white label",
        context: "Uma única base de código · Atlas",
      },
      pages: {
        value: "300+",
        label: "páginas em operação",
        context: "Manutenção e evolução · UNIGUAÇU",
      },
      devbox: {
        value: "DevBox v1.0.0",
        label: "CLI open source",
        context: "Developer Tooling",
      },
    },
  },
  experience: {
    labels: {
      current: "Atual",
      case: "Case",
      context: "Contexto",
      challenges: "Desafios",
      actions: "O que fiz",
      results: "Resultado",
      stack: "Stack",
      takeaway: "O que levo",
      visitSite: "uniscale.tec.br",
    },
    map: {
      caption: "Mapa temporal da trajetória: períodos reais, com experiências que coexistiram em trilhas paralelas.",
      legendEngineering: "Engenharia",
      legendOperations: "Operação e marketing",
      now: "agora",
      names: { gocoffee: "Go Coffee", marcondes: "Marcondes", atlas: "Atlas", slingui: "Slingui", uniguacu: "UNIGUAÇU" },
    },
    current: {
      role: "Desenvolvedor de Sistemas e Aplicações Pleno",
      company: "Faculdade UNIGUAÇU · UniScale",
      location: "Cascavel-PR, presencial",
      summary:
        "Faço parte do time UniScale, que organiza processos, integra sistemas e desenvolve soluções digitais sob medida.",
      highlights: [
        "Entreguei o site do UniScale, do desenvolvimento à publicação.",
        "Implementei um checkout dinâmico integrado a gateway de pagamento, cobrindo o fluxo de ponta a ponta.",
        "Desenvolvo integrações entre sistemas que antes operavam isolados, com Next.js, React, Node.js e Prisma.",
        "Mantenho e evoluo um parque de mais de 300 páginas institucionais (HTML/CSS/JS, WordPress e Webflow), padronizando a estrutura entre projetos.",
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
      location: "Remoto",
      context:
        "Edtech. Apps mobile usados diariamente por alunos de redes escolares, em um ecossistema que precisava atender clientes diferentes.",
      challenges: [
        "Atender 3 clientes com identidade visual e configurações próprias sem multiplicar o código.",
        "Levar apps do zero até a aprovação na Play Store e na App Store.",
        "Manter autenticação OAuth/OIDC e sessão confiáveis em produção.",
        "Ter releases repetíveis para distribuição interna e para as lojas.",
      ],
      actions: [
        "Implementei o fluxo white label / multi-tenant: uma única base de código, com marca e configuração por cliente.",
        "Estruturei o app em arquitetura modular, com módulos independentes para reduzir acoplamento e evoluir o produto com segurança.",
        "Integrei APIs REST com OAuth/OIDC, fluxo de sessão e tratamento de erros e estados.",
        "Automatizei o processo de build, testes e distribuição com CodeMagic e GitHub Actions.",
        "Implementei notificações push (FCM), permissões e WebView.",
        "Colaborei com UX/UI no refinamento de telas, fluxos e componentes.",
        "Também atuei em telas Angular/TypeScript e em rotinas de QA, criando um padrão de UI que resolveu um problema recorrente de z-index.",
      ],
      results: [
        "4 aplicativos publicados na Play Store e na App Store.",
        "3 clientes operando sobre a mesma base white label.",
        "Build, testes e distribuição automatizados.",
      ],
      stack: [
        "Flutter",
        "Dart",
        "OAuth/OIDC",
        "Firebase/FCM",
        "CodeMagic",
        "GitHub Actions",
        "Arquitetura modular",
      ],
      diagram: {
        caption:
          "White label na Atlas: uma base de código atendendo 3 clientes; 4 apps publicados na Play Store e na App Store; build, testes e distribuição automatizados com CodeMagic e GitHub Actions.",
        base: "1 base",
        clients: { before: "3 clientes ", term: "white label", after: "" },
        apps: "4 apps publicados",
        pipeline: ["build", "testes", "distribuição"],
        tools: "CodeMagic · GitHub Actions",
      },
    },
    slingui: {
      role: "Desenvolvedor Web (Angular)",
      company: "Slingui",
      location: "Meio período, remoto",
      summary:
        "SaaS multi-tenant de edtech para escolas de idiomas, com atuação em fluxos críticos como onboarding, autenticação e navegação.",
      highlights: [
        "White label dinâmico por organização (cores, logos e temas) sobre uma única base.",
        "Design tokens com CSS variables / mat-sys no lugar de estilos hardcoded.",
        "Refatoração de telas complexas, como onboarding e hero.",
        "i18n com troca de idioma e de rotas sem recarregamentos desnecessários.",
        "Estados de feedback visual em exercícios e múltipla escolha.",
        "Correções de renderização, estado e manipulação do DOM.",
      ],
      stack: ["Angular", "TypeScript", "Design tokens", "i18n", "Multi-tenant"],
      testimonial: {
        quote:
          "Tive o prazer de trabalhar com o Diogo no time de desenvolvimento da Slingui, onde sua contribuição foi fundamental. Além de ser um desenvolvedor muito competente, ele se destaca pela excelente comunicação e pelo otimismo constante, qualidades que elevam o espírito da equipe. É um profissional dedicado e pronto para encarar qualquer desafio.",
        author: "Thiago Saraiva",
        authorTitle: "Fundador e CEO da Slingui · supervisor direto",
      },
    },
    earlier: {
      title: "Antes da engenharia",
      description: "Experiências que moldaram minha forma de trabalhar.",
      items: {
        marcondes: {
          role: "Traffic Manager",
          company: "Marcondes Comunicação",
          summary:
            "Campanhas no Google Ads e no Meta Ads, Google Analytics, testes A/B em anúncios e landing pages, ajustes em WordPress.",
          takeaway:
            "Penso a tela dentro do funil: de onde o usuário vem, onde ele trava e o que a métrica vai mostrar depois.",
        },
        gocoffee: {
          role: "Barista",
          company: "Go Coffee",
          summary:
            "Gestão das operações da manhã, treinamento de baristas, estoque e atendimento.",
          takeaway:
            "Organização, comunicação e liderança na prática, com contato direto com o cliente.",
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
    unipds: { name: "Pós-graduação em Engenharia de IA Aplicada (UNIPDS, em andamento)", short: "Pós UNIPDS" },
  },
  capabilities: {
    labels: {
      evidence: "Onde aparece",
      deepening: "Em aprofundamento",
      matrixCaption: "Matriz de evidências: onde cada capacidade aparece",
      hasEvidence: "há evidência",
      noEvidence: "sem evidência",
    },
    items: {
      web: {
        title: "Web Engineering",
        description:
          "Aplicações web e SaaS multi-tenant, integrações entre sistemas, checkout, design tokens e i18n.",
        items: ["TypeScript", "Angular", "React", "Next.js", "Node.js", "Prisma"],
      },
      mobile: {
        title: "Mobile Engineering",
        description:
          "Apps Flutter da estrutura à publicação: autenticação, push, permissões e white label.",
        items: ["Flutter", "Dart", "Firebase/FCM", "CodeMagic"],
      },
      product: {
        title: "Product Engineering",
        description:
          "Fluxos críticos (onboarding, autenticação, checkout), white label como requisito de negócio e decisões guiadas por funil e comportamento.",
        items: ["Onboarding", "Autenticação", "Checkout", "White label", "Funil"],
      },
      architecture: {
        title: "Arquitetura & Entrega",
        description:
          "Arquitetura modular, base única multi-marca, CI/CD e ambientes reproduzíveis.",
        items: ["OAuth/OIDC", "REST", "GraphQL", "GitHub Actions", "Docker"],
      },
    },
    deepening: {
      title: "AI Engineering & Developer Tooling",
      description:
        "Área em que estou aprofundando minha atuação: agentes conectados a ferramentas reais, LLMs aplicados a produto e ferramentas que melhoram a experiência de quem desenvolve.",
      items: ["Agentes", "LLMs", "OpenClaw", "CLI", "Docker"],
    },
  },
  projects: {
    labels: {
      github: "GitHub",
      demo: "Demo",
      problem: "Problema",
      built: "O que construí",
      myPart: "Minha parte",
      team: "Equipe",
      decisions: "Decisões",
      learning: "Aprendizado",
      status: "Estado",
      labsTitle: "Labs",
      labsDescription: "Estudos e experimentos menores.",
    },
    diagrams: {
      devbox: {
        caption:
          "Fluxo principal do DevBox: inspect, plan, init e up; doctor, fidelity, down e reset como comandos auxiliares. O fluxo nunca cruza a fronteira de produção: o DevBox não se conecta à produção.",
        boundary: "produção",
      },
      clawdex: {
        caption:
          "ClawDex: o agente recebe pedidos pelo Discord e lê e escreve no Linear via GraphQL, com memória de fase, objetivo, riscos e briefing. Leituras fluem livremente; mutações passam por preview, aguardam confirmação humana explícita e só então são executadas.",
        agent: "agente",
        memory: "memória: fase · objetivo · riscos · briefing",
        human: "humano",
        read: "leitura",
        mutation: "mutação",
        free: "livre",
        states: { preview: "preview", waiting: "aguardando humano", confirmed: "confirmado", execute: "execução" },
      },
    },
    selected: {
      devbox: {
        name: "DevBox",
        meta: "CLI open source · v1.0.0 · MIT · 2026",
        summary:
          "Lê um repositório, entende a stack e gera um ambiente de desenvolvimento local seguro.",
        problem:
          "Subir um projeto localmente costuma depender de documentação desatualizada e de tentativa e erro.",
        built:
          "Um CLI que inspeciona o repositório, mostra o que encontrou e o que vai criar, e só então monta o ambiente em Docker: aplicação, banco, migrations, seed e sandboxes locais de e-mail, storage e cache quando o projeto precisa.",
        commands: ["inspect", "plan", "init", "up", "doctor", "fidelity", "down", "reset"],
        decisions: [
          "Nunca se conecta à produção nem lê dados de produção.",
          "Não copia valores do .env nem inventa credenciais.",
          "Toda detecção vem com evidência, e toda recusa diz o que a causou.",
          "Quando não consegue provar algo, diz isso em vez de inventar.",
          "Escopo da v1 fechado de propósito: Next.js + Prisma + PostgreSQL.",
        ],
        status:
          "v1.0.0, testado em Windows com Docker Desktop. Ainda não publicado no npm.",
        tags: ["TypeScript", "Node.js", "Docker", "Vitest"],
      },
      clawdex: {
        name: "ClawDex — Product Owner Agent com IA",
        meta: "Projeto pessoal · protótipo funcional avançado",
        summary: "Um agente que valida contexto e backlog antes da execução.",
        problem:
          "Muita decisão de produto acontece no feeling: tasks sem contexto, backlog desalinhado e prioridade mudando viram retrabalho.",
        built:
          "Um agente sobre OpenClaw, usado pelo Discord e conectado ao Linear via GraphQL. Ele mantém memória do contexto do projeto (fase, objetivo, riscos e briefing), cruza esse contexto com as tasks existentes, aponta o que está mal definido ou desalinhado e sugere priorização e próximos passos.",
        decisions: [
          "Operações de leitura separadas das mutações.",
          "Toda mudança crítica segue preview → confirmação explícita → execução.",
          "O agente não substitui o PO: cria um ponto de validação antes do desenvolvimento.",
        ],
        learning: "IA não organiza projeto bagunçado — ela expõe isso mais rápido.",
        tags: ["OpenClaw", "Node.js", "Discord", "Linear", "GraphQL", "LLM"],
      },
      spark: {
        name: "Spark — CRM de Vendas",
        meta: "Projeto acadêmico em equipe · Univel · 2025",
        summary:
          "CRM em três frentes integradas: mobile para o dia a dia de vendas, desktop para gestão e uma API conectando os dados.",
        myPart:
          "O aplicativo mobile em Flutter: autenticação, cadastro de clientes, fluxo de vendas e suporte offline, com foco em arquitetura, organização do código, integração com APIs e componentes reutilizáveis.",
        team: "O desktop em C#/WPF e a API em Python com Supabase foram desenvolvidos pelos outros integrantes da equipe.",
        tags: ["Flutter", "Dart", "REST"],
      },
      pdfTranscribe: {
        name: "PDF Transcribe",
        meta: "Projeto pessoal com uso real",
        summary:
          "Construído para ajudar uma pessoa próxima a estudar a partir de PDFs e imagens.",
        problem:
          "Estudar a partir de PDFs e imagens difíceis de acessar ou transcrever consome tempo.",
        built:
          "Upload de PDF, extração de páginas, miniaturas, OCR e revisão do texto, em um monorepo com front-end web e API.",
        tags: ["React", "FastAPI", "Python", "Tesseract (OCR)", "PyMuPDF"],
      },
    },
    labs: {
      postIa: {
        name: "Post.IA",
        description:
          "MVP que transforma briefing em posts usando LLM local (Ollama).",
        tags: ["Next.js", "LLM"],
      },
      formApi: {
        name: "formAPI",
        description:
          "App Flutter com MVVM + Riverpod, paginação, cache local e testes unitários e de widget.",
        tags: ["Flutter", "Riverpod"],
      },
      sobControle: {
        name: "SobControle",
        description:
          "App React Native + TypeScript com autenticação JWT e rotas protegidas.",
        tags: ["React Native", "JWT"],
      },
      gocoffeeLp: {
        name: "LP GoCoffee",
        description: "Landing page em Angular com foco em narrativa visual e UI.",
        tags: ["Angular", "SCSS"],
      },
    },
  },
  thinking: {
    labels: {
      evidence: "Onde aparece",
      studying: "Em estudo",
    },
    items: [
      {
        title: "Boa parte dos problemas nasce antes do código.",
        description:
          "Decisões que ninguém registrou, tasks sem contexto e backlog desalinhado aparecem depois como retrabalho. Por isso, definição vem antes da execução.",
        evidence: "ClawDex · decisões documentadas no DevBox",
      },
      {
        title: "Quando não dá para provar, não invente.",
        description:
          "Seja numa ferramenta, num agente ou numa estimativa: sem evidência, o sistema deve dizer isso em vez de preencher a lacuna com suposição.",
        evidence: "DevBox",
      },
      {
        title: "Variação é configuração, não cópia.",
        description:
          "O mesmo produto para marcas diferentes pede uma única base, com marca e tema tratados como configuração.",
        evidence: "Atlas (3 clientes) · Slingui (white label por organização)",
      },
      {
        title: "Padronizar cedo custa menos que corrigir tarde.",
        description:
          "Tokens de design, textos centralizados, camadas de z-index: detalhes que ninguém vê e que evitam retrabalho quando o produto cresce.",
        evidence: "Slingui · Atlas",
      },
      {
        title: "Interface também é funil.",
        description:
          "Cada tela tem um antes e um depois: de onde o usuário vem, onde ele trava e o que a métrica vai mostrar.",
        evidence: "Marcondes · checkout na UNIGUAÇU",
      },
      {
        title: "Agentes úteis precisam continuar previsíveis quando algo dá errado.",
        description:
          "Fazer um agente funcionar numa demo é fácil. Em produção, ele precisa de retries controlados, operações idempotentes, estado recuperável e execução observável — e ação crítica passa por confirmação humana.",
        evidence:
          "ClawDex (preview → confirmação) · pós em Engenharia de IA Aplicada",
        studying: true,
      },
    ],
  },
  about: {
    paragraphs: [
      "Hoje atuo como Desenvolvedor de Sistemas e Aplicações Pleno na Faculdade UNIGUAÇU, dentro do time UniScale, trabalhando com aplicações web, integrações entre sistemas e checkout.",
      "Antes da engenharia, trabalhei com operação — liderando o turno de uma cafeteria e treinando equipe — e com tráfego pago, lendo funil, métricas e testes A/B. Foi ali que aprendi a olhar para quem está do outro lado da tela.",
      "Na Atlas, o mobile se tornou uma parte central da minha atuação profissional: publiquei apps Flutter usados diariamente por alunos e aprendi a cuidar de arquitetura, white label e release. Em paralelo, na Slingui, trabalhei em um SaaS multi-tenant em Angular, com design tokens e i18n. Na UNIGUAÇU, o escopo se ampliou para web, integrações e manutenção em escala.",
      "Gosto de construir produtos que atendem mais de um cliente, fluxos críticos como autenticação e checkout, e ferramentas que tiram trabalho manual das pessoas — de um CLI que monta ambientes a um agente que valida backlog.",
      "Agora estou aprofundando minha atuação em engenharia de IA aplicada, com uma pós-graduação em andamento e projetos próprios com agentes.",
    ],
    quote:
      "Eu não gosto de construir tela por construir. Gosto de entender o que está por trás do problema, organizar as ideias e transformar isso em algo simples, funcional e bem pensado.",
    factsTitle: "Dados",
    facts: [
      {
        label: "Formação",
        value:
          "Tecnólogo em Análise e Desenvolvimento de Sistemas · Univel · 2023–2025 (concluído)",
      },
      {
        label: "Pós-graduação",
        value:
          "Engenharia de Inteligência Artificial Aplicada · UNIPDS · 2026–2027 (em andamento)",
      },
      {
        label: "Idiomas",
        value: "Português (nativo) · Inglês (intermediário)",
      },
      {
        label: "Base",
        value: "Cascavel-PR",
      },
    ],
  },
  community: {
    items: {
      devpr: {
        organization: "DevParaná",
        role: "Community Manager (voluntário)",
        period: "fev. 2025 – atual",
        summary:
          "Ajudo a organizar os eventos da comunidade, da divulgação à recepção e ao apoio no dia, incluindo a DevPR Conference 2025.",
        linkLabel: "devpr.org",
      },
      scouting: {
        organization: "Grupo Escoteiro Aldeia Verde",
        role: "Escotismo",
        period: "desde 2016",
        summary:
          "Escoteiro da Pátria. Uma escola de responsabilidade, planejamento e decisão em grupo.",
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
      eyebrow: "Experiência",
      title: "Software em produção, em contextos diferentes.",
      description:
        "De apps mobile publicados a SaaS multi-tenant e integrações entre sistemas.",
    },
    capabilities: {
      eyebrow: "Capacidades",
      title: "O que sei construir — e onde isso aparece.",
    },
    projects: {
      eyebrow: "Projetos",
      title: "Projetos selecionados",
      description:
        "Projetos próprios e acadêmicos, cada um com problema, decisões e estado real.",
    },
    thinking: {
      eyebrow: "Como penso",
      title: "Como penso sobre engenharia e produto",
    },
    about: {
      eyebrow: "Sobre",
      title: "Um caminho que começou longe do código.",
    },
    community: {
      eyebrow: "Além do código",
      title: "Comunidade e formação pessoal",
    },
    finalCta: {
      eyebrow: "Contato",
      title: "Vamos conversar",
      description:
        "Aberto a boas oportunidades em times de produto, projetos interessantes, colaborações e conversas técnicas — sobre web, mobile, arquitetura ou IA aplicada. Comunidade e eventos também são assunto bem-vindo.",
    },
  },
  footer: {
    socialLinksAriaLabel: "Links sociais",
  },
} satisfies SiteContent;
