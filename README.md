# devdag.com.br

Portfólio de **Diogo Arthur Gulhak**, engenheiro de software. No ar em **[devdag.com.br](https://devdag.com.br)**.

> Software que funciona no mundo real, não só na demo.

O site apresenta cada projeto como um case (problema, decisão e entrega) e traz **4 demos ao vivo** que rodam direto no navegador, sem cadastro:

| Demo | O que mostra |
| --- | --- |
| [Fidelidade white label](https://devdag.com.br/projetos/fidelidade) | Cartão no celular com QR de 60 s, visão do cliente, do atendente e do painel da marca |
| [ClawDex · PO Agent](https://devdag.com.br/projetos/clawdex) | Agente de IA que revisa o backlog e aponta tarefas mal definidas |
| [Project Flow](https://devdag.com.br/projetos/project-flow) | Editor de mapas, fluxos e arquitetura que roda só no navegador |
| [Spark CRM](https://devdag.com.br/projetos/spark) | App de vendas recriado para a web ([código](https://github.com/Kadjow/Sistema_Vendas)) |

O [Djow](https://devdag.com.br/projetos/djow), app de voz para Windows, tem página própria com download. Ver [`docs/djow.md`](docs/djow.md).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Radix · next-themes · deploy na Vercel.

## Destaques técnicos

- **PT-BR e EN-US** com todo o conteúdo tipado em `src/i18n/locales`; o idioma fica em cookie.
- **Tema escuro e claro** com tokens próprios (`src/styles/tokens.css`).
- **Demos isoladas**: apps Vite + React estáticos em `public/demos/<app>`, servidos por rewrites e com CSP própria (ver [`docs/demos.md`](docs/demos.md)). O agente do ClawDex roda num serviço privado separado; o site só tem a tela.
- **Paleta de comandos** (⌘K / Ctrl+K) para navegar, abrir demos e agendar uma conversa.
- **Analytics com consentimento**: GTM + GA4 com Consent Mode v2 começando negado.
- **SEO**: sitemap, robots, Open Graph gerado com `next/og` e dados estruturados de pessoa.

## Rodar localmente

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm build
```

## Contato

[LinkedIn](https://www.linkedin.com/in/dagulhak/) · [GitHub](https://github.com/Kadjow) · [dgulhak@gmail.com](mailto:dgulhak@gmail.com)
