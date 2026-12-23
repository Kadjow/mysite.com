# Demos ao vivo

Builds estáticos dos projetos, servidos em `devdag.com.br/demos/...` e embutidos nas páginas de case.

## Project Flow (`/demos/flow/`)

- Origem: `Kadjow/project-flow`, commit `8cef18f` (branch `feat/base-path`).
- Roda 100% no navegador; os dados ficam no IndexedDB de quem usa.
- Para atualizar:

```bash
cd project-flow
npm ci
npx vite build --base=/demos/flow/
rm -rf ../mysite.com/public/demos/flow
cp -r dist ../mysite.com/public/demos/flow
```

As rotas internas do app caem no `index.html` pela regra `fallback` em `next.config.ts`.

## Spark (`/demos/spark/`)

- Origem: `Kadjow/Sistema_Vendas`, pasta `Web/` (commit `e03b822`). É uma versão web recriada do app Flutter, com dados de exemplo e sem backend.
- Os dados ficam no `localStorage` de quem usa; o Perfil tem "Restaurar dados de exemplo".
- Para atualizar:

```bash
cd Sistema_Vendas/Web
npm ci
npx vite build --base=/demos/spark/
rm -rf ../../mysite.com/public/demos/spark
cp -r dist ../../mysite.com/public/demos/spark
```

## ClawDex (`/demos/clawdex/`)

- A tela da demo (Discord + board do Linear simulados) fica em `demos-src/clawdex/` e não tem lógica do agente.
- A lógica roda no repositório privado `Kadjow/clawdex-demo-api` (função na Vercel). O site repassa `/api/clawdex` para ela (`next.config.ts`).
- O servidor não guarda estado: cada visitante manda o próprio board e recebe o board novo.
- Para atualizar a tela:

```bash
cd demos-src/clawdex
npm ci
npx vite build --base=/demos/clawdex/
rm -rf ../../public/demos/clawdex
cp -r dist ../../public/demos/clawdex
```

## Fidelidade white label (`/demos/fidelidade/`)

- Demo recriada para o portfólio a partir das regras do sistema de fidelidade (repositório privado): cartão do cliente, leitor do atendente e painel, com seletor de marca para mostrar o white label.
- Código em `demos-src/fidelidade/`. Não usa banco, login nem código do sistema real; os dados são de exemplo.

```bash
cd demos-src/fidelidade
npm ci
npx vite build --base=/demos/fidelidade/
rm -rf ../../public/demos/fidelidade
cp -r dist ../../public/demos/fidelidade
```
