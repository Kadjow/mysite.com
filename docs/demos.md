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
