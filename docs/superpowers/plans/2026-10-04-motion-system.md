# Fase 2 — Motion & Visual System · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans, **sequencialmente** (uma etapa por vez, sem subagentes em paralelo), para implementar este plano task a task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar a linguagem visual e o motion system da Fase 2 (instrumento do Hero, decomposição do vocabulário pelas seções, política única de motion) sem perder robustez, acessibilidade ou performance — e provar isso contra um baseline medido.

**Architecture:** Server Components renderizam toda a marcação (SVG + HTML). CSS renderiza todo movimento a partir de atributos (`data-*`) e CSS vars. Ilhas client mínimas só escrevem atributos/vars: um store único de política de motion (bootstrap inline antes do primeiro paint), um `IntersectionObserver` compartilhado para Reveal, e adaptadores de input (framer-motion **apenas hooks**: `useScroll`, `useSpring`, `useMotionValueEvent`).

**Tech Stack:** Next.js 16.2 (App Router, Turbopack), React 19.2, Tailwind CSS 4 (Lightning CSS — nesting nativo), framer-motion 12 (hooks), next-themes, pnpm 10, Node 24 (`node --test` com type stripping nativo), Playwright + `@axe-core/playwright` (devDependencies).

**Spec:** `docs/superpowers/specs/2026-10-04-motion-system-design.md` — fonte de verdade. Toda referência `§x.y` abaixo aponta para ela.

> **Milestone Mode — continuous execution with internal gates (a partir de 2026-10-04, após o commit de fechamento do G1).** E2a → E8 são um único milestone. Os gates (GATE HERO, G4, G5, G7, G8, G9, Gate B/C/D, Gate Final) passam a ser **gates de validação, não de autorização**: implementa → testa → revisa (orquestrador Opus) → gera evidência em `docs/superpowers/baselines/<etapa>/` → se verde, segue. Parada só por: gate vermelho após tentativa razoável de correção; decisão visual/conceitual não resolvida pela spec; risco destrutivo; nova dependência de runtime; orçamento estourado sem correção segura; conflito spec × implementação. Decisões de "validação visual" são fechadas pelo orquestrador contra a spec e registradas no README da etapa. G5 (trilha de formação) fica no padrão da spec: **fora**. Commits locais por checkpoint; nenhum push. Recuperação após interrupção: último commit = último gate verde.

## Global Constraints

- Zero dependências novas de **runtime**. Novas devDependencies permitidas: `@playwright/test`, `@axe-core/playwright` (e nada mais).
- framer-motion é a única engine de motion; **somente hooks** (nenhum componente `motion.*` ao final da E1). Sem Anime.js, sem Three.js.
- Sem pin, sem scroll hijacking, sem biblioteca de smooth scroll.
- Todo conteúdo visível sem JS, com erro de bundle, com falha de hidratação e com reduced motion.
- Nenhum elemento técnico sem referente real (labels, estados, números, diagramas). Dados factuais: só os do i18n atual / memória `site-canonical-facts` — nunca inventar.
- Política de motion: `reduced = S`; `ambient = U ?? (S ? "off" : "on")`; publicada em `<html data-js data-motion="full|reduced" data-ambient="on|off">` antes do primeiro paint.
- Alvo de interação de controles pequenos ≈ 44×44 CSS px (decisão de produto, não limiar de conformidade).
- Mono mínimo 11px. Texto ≥ 4.5:1; gráfico informativo ≥ 3:1. Nunca só cor.
- Orçamentos vs E0: JS ≤ +5 KB gz; CSS ≤ +8 KB gz; LCP lab ≤ 2.0s; CLS ≤ 0.05; TBT ≤ baseline + 50ms; INP ≤ 200ms.
- pt-BR e en-US sempre sincronizados (`satisfies SiteContent`).
- Cada etapa termina com commit local próprio. **Nunca `git push`.** Nunca `git reset --hard`, `git clean`, `--no-verify`.
- Breakpoints: mobile `<768px` · tablet `768–1023px` (`md`) · desktop `≥1024px` (`lg`). Interação depende de `(hover: hover) and (pointer: fine)`, nunca de largura.

## Review Focus

Falhas que a spec implica, nenhum teste de etapa exercitaria por padrão, e mais prováveis de morder um visitante real. Cada linha já tem seu teste adicionado à task dona:

1. **Troca de idioma durante a sessão** (server action + refresh RSC) com Reveal já inicializado → nenhum conteúdo pode ficar preso em `pending`/opacity 0; toggle mantém estado. → Task 1.5, teste `locale switch keeps content visible`.
2. **`localStorage` bloqueado** (Safari privado, política corporativa) → bootstrap e store não podem lançar; toggle continua funcionando em memória. → Task 1.1 (unit) e Task 1.6 (E2E `blocked storage`).
3. **Deep link direto para âncora** (`/#atlas`, `/#clawdex`, `/#capacidades-product`) no primeiro load → alvo visível imediatamente e não escondido sob o header. → Task 1.6 (`deep link`) e Task 2.6 (pillars, via `anchors.spec.ts`).
4. **Impressão / exportação PDF da página** → elementos `pending` e diagramas não podem sair invisíveis. → Task 1.4 (CSS `@media print`) + Task 1.5 (`print media shows everything`).
5. **Redimensionar a janela atravessando breakpoints após o load** (desktop → mobile e vice-versa) → diagramas ligados ao scroll precisam cair no estado final; chips/labels do Hero continuam utilizáveis. → Task 4.4 (`resize desktop→mobile`) e Task 2.6 (`resize keeps pillars reachable`).

---

## 1. Resumo da estratégia

1. **Medir antes de mudar (E0).** Infra de testes + baseline numérico (peso de página, Lighthouse ×3, axe, overflow, screenshots). Testes de invariantes que o site atual **viola** entram marcados `test.fail(…, "EXPECTED-FAIL[E0→<etapa>]: …")` — a suíte nunca fica vermelha; quando a correção chega, o teste "passa inesperadamente" e obriga a remover a anotação na própria etapa. Histórico: antes quebrava → esta etapa corrigiu → agora é regressão protegida.
2. **Fundação sem mudança de design (E1).** Política de motion, Reveal CSS com fail-safe por elemento, CountUp sem framer, tokens novos, correções de a11y/layout. Gate visual G1 (cores).
3. **Hero isolado e gate forte (E2a estrutural → E2b motion → GATE HERO).** Nada da linguagem é propagado antes da aprovação explícita do Hero.
4. **Propagação por seção (E3–E7)**, cada diagrama independente; só `DiagramFigure`, `--p` e `ScrollProgress` são compartilhados (E4), porque a spec os justificou e os três diagramas os usam.
5. **QA e prova final (E8):** suíte completa, checklist manual, comparação E0 × E8 com veredito melhorou/manteve/piorou por métrica.

**Ajustes de sequência em relação à tabela §7 da spec (explícitos, não silenciosos):**
- `MotionToggle` é construído na **E2b** (não E1): na E1 não existe movimento ambiente para controlar. A política/store que ele usa nasce na E1.
- O script de bootstrap vive dentro de `src/lib/motion/policy.ts` (export `motionBootstrapScript`) em vez de `bootstrap.ts`: assim o módulo puro não importa outro módulo, e `node --test` o executa sem resolver imports. Mesmo conteúdo, um arquivo a menos.
- `id="clawdex"` e `id="capacidades-product"` entram na **E2a** (não E6/E5), porque os pillars do Hero apontam para eles e o teste de âncoras do gate do Hero precisa que existam.

## 2. Sequência E0–E8

| Etapa | Entrega | Complexidade relativa | Commits |
|---|---|---|---|
| E0 | Infra de testes + baseline medido | M | 1 |
| E1 | Política de motion + Reveal CSS + tokens + correções a11y/layout | L | 2 (E1a, E1b) |
| E2a | Hero estrutural: geometria, SVG, foto, labels, pillars, estado estático, a11y | M–L | 1 |
| E2b | Hero motion: intro, ambiente, playhead, toggle, pointer, saída, handoff | L | 1 |
| GATE HERO | Medição, capturas, checklist, aprovação explícita | — | 1 (evidências) |
| E3 | Trilho de provas + mapa temporal + indicador do header | L | 1 |
| E4 | `DiagramFigure` + `--p` + `ScrollProgress` + Atlas | M | 1 |
| E5 | Modelo tipado de evidências + matriz + tags | M | 1 |
| E6 | Projetos: composição/respiro + DevBox + ClawDex + Labs | L | 1 |
| E7 | Como penso, Sobre, Comunidade, CTA, footer | S–M | 1 |
| E8 | QA completo + orçamentos + relatório E0×E8 | M | 1 |

**Por que E1 tem 2 commits:** E1a (comportamento: política, bootstrap, Reveal, CountUp) e E1b (visual: tokens, fundo, correções de layout) são domínios de risco diferentes. O gate G1 (cores) pode rejeitar E1b sem invalidar E1a, e reverter só cores fica trivial.

## 3. Dependências entre etapas

```
E0 ─▶ E1a ─▶ E1b ─▶ E2a ─▶ E2b ══GATE HERO══▶ E3 ─▶ E4 ─▶ E6 ─▶ E7 ─▶ E8
                                                  └──▶ E5 ───────────┘   (grafo arquitetural)
```

- E2 depende de E1 (política, store, Reveal, tokens `--pillar-*`).
- E3 depende do gate do Hero (handoff visual) e de E1.
- E4 depende de E1 (Reveal/`observeOnce`, política).
- E5 depende arquiteturalmente só de E1.

**Execução: estritamente serial**, independente do grafo:

`E0 → E1a → E1b → E2a → E2b → GATE HERO → E3 → E4 → E5 → E6 → E7 → E8`

- Um estado do repositório por vez; um commit verificável por vez; gates humanos claros.
- Sem subagentes em paralelo; E5 **não** roda em paralelo com E3/E4.
- Executor: Sonnet, via `superpowers:executing-plans` (fluxo sequencial). Revisão final da branch inteira no Opus após a E8.
- E6 depende de E4 (`DiagramFigure`, `ScrollProgress`, `--p`).
- E7 depende de E1 (CTA usa Reveal + desenho CSS).
- E8 depende de todas.

## 4. Checkpoints de decisão (hipóteses da spec §10 → gates)

| # | Decisão | Classe | Onde aparece | Como é resolvida |
|---|---|---|---|---|
| G1 | Valores OKLCH finais (neutros quentes, pillars) | **Validação visual** + medição técnica de contraste | Fim da E1b | Executor aplica valores iniciais deste plano, mede contraste (axe + Task 1.9), gera screenshots light/dark e **para** para aprovação |
| G2 | Composição do Hero: raios, ângulos dos pillars, tamanho da foto, intensidade do ambiente | **Validação visual + decisão do usuário** | GATE HERO (após E2b) | Valores iniciais deste plano; ajustes só dentro de `instrument-geometry.ts`; usuário aprova screenshots + demo |
| G3 | Limitação do framer-motion | **Técnica** (documentar antes de propor dep) | E2b (e E4) | Se ocorrer: registrar em `docs/superpowers/baselines/e2/notes.md` e parar; **não** instalar nada |
| G4 | Faixas de `--p` de cada diagrama | **Técnica no protótipo + validação visual** | E4 (Atlas), E6 (DevBox, ClawDex) | Executor ajusta faixas dentro do arquivo do diagrama respeitando invariantes testadas (ordem); usuário valida screenshots/scroll |
| G5 | Trilha de formação no mapa temporal | **Decisão do usuário** | Início da E3 | Padrão: **fora**. Executor pergunta antes de iniciar E3; só implementa se o usuário pedir |
| G6 | Retorno do link UniScale | **Decisão do usuário** | Fora da Fase 2 | Não tocar. Quando o domínio voltar, commit separado recolocando a prop `link` em `experience-section.tsx` |
| G7 | Assimetria do trilho de provas; distância de respiro entre DevBox e ClawDex | **Validação visual** | Fim da E3; fim da E6 | Screenshots + medição automática da distância (Task 6.5) |
| G8 | Cards de capacidade "mais leves" vs matriz | **Validação visual** | Fim da E5 | Screenshots md/lg |
| G9 | Composição editorial de Como penso / Sobre | **Validação visual** | Fim da E7 | Screenshots |

Regra para o executor: **nenhuma decisão das classes "decisão do usuário" ou "validação visual" é fechada silenciosamente.** Ao atingir o gate, o executor para, apresenta evidência (screenshots, números) e espera.

## 5. Riscos principais

| Risco | Impacto | Mitigação |
|---|---|---|
| Complexidade do CSS do Hero (intro + ambiente + saída + pointer + reduced + no-JS) | Alto | Propriedades de transform **individuais** (`rotate`/`translate`/`scale`) para ambiente/parallax e `transform` só para saída — nunca a mesma propriedade em duas fontes; gating via "space toggle" documentado; testes E2E por estado (não por timing) |
| Safari: `@property`, `pathLength` em `<path>`, `:has()`, nesting | Médio | Usar só `<path>` com `pathLength`; projeto Playwright `webkit-smoke`; `@property` com `initial-value: 1` (sem suporte → estado final) |
| Remover `overflow-x-clip` da raiz revela overflow mascarado | Médio | E0 mede; E1b corrige no componente culpado, nunca na raiz |
| Hidratação: atributos alterados antes do React | Médio | Só `<html>` é alterado antes da hidratação (já tem `suppressHydrationWarning`); `data-reveal` só muda em `useEffect` |
| Ruído de medição (Lighthouse/bundle) | Médio | Mediana de 3 execuções; mesma máquina/porta/comando; tolerâncias explícitas no `compare-baseline` |
| Turbopack + `allowImportingTsExtensions` (imports `.ts` nos testes) | Baixo | Módulos de `src/` nunca importam com extensão; só os testes importam com `.ts`, e Next não compila `tests/` |
| Escopo grande (9 etapas) e deriva de design | Alto | Gates G1–G9, gate forte do Hero, commits por etapa, nenhuma decisão visual silenciosa |
| Flakiness E2E com animação | Médio | Asserções sobre atributos/estado final; `reducedMotion: "reduce"` onde o teste não é sobre motion; nada de `waitForTimeout` para sincronizar animação |

---

## 6. Mapa de arquivos

**Novos (ao longo da fase):**
```
playwright.config.ts
tests/e2e/fixtures.ts                         helpers compartilhados (locale, tema, overflow, opacidade efetiva)
tests/e2e/*.spec.ts                           specs por tema (ver cada task)
tests/e2e/axe-baseline.json                   regras axe pré-existentes (E0); deve ficar vazio no fim (E8)
tests/unit/*.test.ts                          node --test
scripts/measure-page-weight.mjs               peso de página via Playwright
scripts/summarize-lighthouse.mjs              mediana de 3 runs
scripts/compare-baseline.mjs                  veredito por métrica + checagem de orçamento
docs/superpowers/baselines/e0|e1|e2|e4|e6|e8/ resultados
src/lib/motion/policy.ts                      puro: política + bootstrap script
src/lib/motion/store.ts                       store externo (client)
src/lib/motion/use-motion-policy.ts           hook (client)
src/lib/motion/in-view.ts                     IntersectionObserver compartilhado (once)
src/components/motion/reveal-observer.tsx     client, renderiza null
src/components/motion/motion-toggle.tsx       client
src/components/motion/scroll-progress.tsx     client
src/styles/motion.css                         tokens + reveal + print + reduced
src/styles/instrument.css                     Hero
src/styles/sections.css                       provas, mapa, header, matriz, labs, thinking, about, cta
src/styles/diagrams.css                       --p, DiagramFigure, Atlas, DevBox, ClawDex
src/components/hero/instrument-geometry.ts    puro
src/components/hero/hero-instrument.tsx       server
src/components/hero/instrument-stage.tsx      client
src/components/diagrams/diagram-figure.tsx    server
src/components/diagrams/career-map.tsx        server
src/components/diagrams/atlas-diagram.tsx     server
src/components/diagrams/devbox-diagram.tsx    server
src/components/diagrams/clawdex-diagram.tsx   server
src/components/diagrams/cycle-arc.tsx         server (CTA)
src/components/sections/evidence-matrix.tsx   server
src/data/career.ts · src/data/evidence.ts
src/lib/pack-lanes.ts · src/lib/format-period.ts
```

**Removidos:** `src/components/cards/metric-card.tsx` (E3, substituído pelo trilho), `src/assets/images/profile/diogo-gulhak.png` (E2, se não referenciado).

**Nunca tocar na Fase 2:** `public/diogo-arthur-gulhak-curriculo.pdf`, `src/i18n/set-locale.ts`, `src/i18n/get-content.ts`, `src/i18n/config.ts`, `src/components/ui/*` (shadcn), `src/data/social-links.ts`, `docs/superpowers/specs/*`, `README.md`, `components.json`, `pnpm-lock.yaml` (exceto pela instalação da E0).

---

# 7. Plano detalhado

## E0 — Baseline imutável

**Objetivo:** Registrar o estado exato do site **antes** da Fase 2 (HEAD `47e14c2`) de forma reproduzível, e só então adicionar a infraestrutura de testes. Nenhuma mudança em `src/`.

**Dependências:** branch `feat/site-motion-system`, HEAD = commit do plano (documental, filho de `47e14c2`), working tree limpo.

**Estrutura:**
- **E0.1 — capturar estado inicial** sem tocar em dependências: git, ambiente, build de produção (com `BUILD_ID`), bundle estático, Lighthouse ×3.
- **E0.2 — infraestrutura de teste** (`@playwright/test`, `@axe-core/playwright` como devDependencies) e medições que exigem browser automatizado (peso de página, screenshots light/dark × pt/en × viewports, overflow, axe, sem JS) **contra o mesmo artefato de build da E0.1** — sem rebuild, `BUILD_ID` conferido. Assim toda medição da E0 é atribuível ao runtime de `47e14c2`.

**Arquivos:** novos — `scripts/{measure-static-bundle,summarize-lighthouse,measure-page-weight,compare-baseline}.mjs`, `playwright.config.ts`, `tests/e2e/fixtures.ts`, `tests/e2e/{smoke,nojs,overflow,axe,anchors,keyboard,baseline-capture}.spec.ts`, `tests/e2e/axe-baseline.json`, `docs/superpowers/baselines/e0/*`. Alterados — `package.json`, `pnpm-lock.yaml`, `.gitignore`, `tsconfig.json`. **Não tocar:** qualquer arquivo em `src/`, `next.config.ts`.

### Protocolo de medição (vale para E0, E1b, Gate Hero, E4, E6, E8)

| Item | Valor fixo |
|---|---|
| Runtime | **produção**: `pnpm build` + `pnpm start --port 3100`. **Nunca** `next dev`. |
| Máquina | mesma máquina em todas as etapas; registrar OS, CPU, RAM; na tomada; apps pesados fechados |
| Lighthouse | `pnpm dlx lighthouse@12` (versão resolvida registrada), preset **mobile padrão** (emulação Moto G Power, throttling simulado), categorias performance + accessibility, `--chrome-flags="--headless=new"`, Chrome instalado do sistema (versão registrada via `hostUserAgent`) |
| Runs | **3** por etapa; **mediana** de cada métrica |
| Peso de página | Playwright Chromium (versão registrada), viewports 390×844 e 1440×900, `waitUntil: "networkidle"`, soma de `encodedBodySize` (bytes comprimidos transferidos) |
| Bundle estático | soma gzip de `.next/static/**/*.js` e `*.css` do build medido |
| Screenshots | Playwright Chromium, `reducedMotion: "reduce"`, full page, JPEG q70; combinações: pt-BR light 320/390/768/1024/1440, pt-BR dark 390/1440, en-US light 1440, en-US dark 390 |
| Locale / tema | cookie `portfolio-locale`; `colorScheme` emulado (`defaultTheme="system"`) |
| Paridade | `compare-baseline.mjs` **avisa** se versão do Lighthouse, major do Chrome ou `benchmarkIndex` (±20%) diferirem entre as etapas comparadas |

### Política de expected failures

- **A suíte nunca termina uma etapa vermelha.** Falha pré-existente do site atual é registrada com `test.fail(condição, "EXPECTED-FAIL[E0→<etapa>]: <motivo>")` — o prefixo é obrigatório e "grepável".
- Toda anotação está listada na tabela "Expected failures" de `docs/superpowers/baselines/e0/README.md` (teste → motivo → etapa que corrige).
- Quando a etapa dona corrige o problema, o Playwright acusa *"expected to fail, but passed"* (suíte vermelha). O executor **remove a anotação nessa mesma etapa** e escreve no corpo do commit: `Fixes expected failure: <nome do teste>`. A partir daí o teste é regressão normal.
- Testes criados **depois** da E0 nunca recebem `test.fail`: precisam passar.
- Fim de cada etapa: `grep -rn "EXPECTED-FAIL" tests/e2e` deve coincidir com o registro (menos as já corrigidas). Fim da E8: vazio.

---

### E0.1 — Capturar estado inicial

### Task 0.1: Estado, ambiente, build, bundle estático e Lighthouse

**Files:**
- Create: `scripts/measure-static-bundle.mjs`, `scripts/summarize-lighthouse.mjs`, `docs/superpowers/baselines/e0/README.md`, `docs/superpowers/baselines/e0/{static-bundle.json,summary.json}`

**Interfaces:**
- Produces: `node scripts/measure-static-bundle.mjs <out.json>`; `node scripts/summarize-lighthouse.mjs <rawDir> <out.json>`; valor de `.next/BUILD_ID` da E0.

- [ ] **Step 1: Estado git e ambiente**

Run (Bash):
```bash
git branch --show-current && git rev-parse HEAD && git log --oneline -3 && git status --short
node -v && pnpm -v
```
Run (PowerShell):
```powershell
(Get-CimInstance Win32_OperatingSystem).Caption; (Get-CimInstance Win32_OperatingSystem).Version
(Get-CimInstance Win32_Processor).Name
[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1GB, 1)
```
Expected: branch `feat/site-motion-system`; status vazio; `git diff --stat 47e14c2 -- src` vazio. Copiar tudo para `docs/superpowers/baselines/e0/README.md`, seções **Estado** e **Ambiente**.

- [ ] **Step 2: Build de produção do HEAD atual**

Run:
```bash
pnpm build
cat .next/BUILD_ID
git status --short
```
Expected: build OK; anotar o `BUILD_ID` no README (seção **Build**); `git status` continua vazio. **Este artefato `.next/` é o objeto medido em toda a E0 — não rodar `pnpm build` de novo até o fim da E0.**

- [ ] **Step 3: `scripts/measure-static-bundle.mjs`** (zero dependências)

```js
import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

const [, , out = "docs/superpowers/baselines/e0/static-bundle.json"] = process.argv;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

const totals = { buildId: (await readFile(".next/BUILD_ID", "utf8")).trim(), js: { raw: 0, gzip: 0, files: 0 }, css: { raw: 0, gzip: 0, files: 0 } };
for await (const file of walk(".next/static")) {
  const kind = file.endsWith(".js") ? "js" : file.endsWith(".css") ? "css" : null;
  if (!kind) continue;
  const content = await readFile(file);
  totals[kind].raw += content.length;
  totals[kind].gzip += gzipSync(content, { level: 9 }).length;
  totals[kind].files += 1;
}
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(totals, null, 2)}\n`);
console.log(totals);
```

Run: `node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e0/static-bundle.json`
Expected: JSON com `buildId` igual ao do Step 2.

- [ ] **Step 4: `scripts/summarize-lighthouse.mjs`** (zero dependências)

```js
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [, , rawDir, out] = process.argv;
const files = (await readdir(rawDir)).filter((f) => f.endsWith(".json"));
const runs = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(rawDir, f), "utf8"))));
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const pick = (id) => median(runs.map((r) => r.audits[id].numericValue));
const summary = {
  runs: runs.length,
  environment: {
    lighthouseVersion: runs[0].lighthouseVersion,
    hostUserAgent: runs[0].environment.hostUserAgent,
    benchmarkIndex: median(runs.map((r) => r.environment.benchmarkIndex)),
    formFactor: runs[0].configSettings.formFactor,
    throttlingMethod: runs[0].configSettings.throttlingMethod,
  },
  performanceScore: median(runs.map((r) => r.categories.performance.score)),
  accessibilityScore: median(runs.map((r) => r.categories.accessibility.score)),
  lcpMs: pick("largest-contentful-paint"),
  cls: pick("cumulative-layout-shift"),
  tbtMs: pick("total-blocking-time"),
  mainThreadMs: pick("mainthread-work-breakdown"),
  bootupMs: pick("bootup-time"),
};
await writeFile(out, `${JSON.stringify(summary, null, 2)}\n`);
console.log(summary);
```

- [ ] **Step 5: Lighthouse ×3 contra o build da E0**

Run:
```bash
pnpm start --port 3100   # em background; aguardar "Ready"
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e0/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e0/raw docs/superpowers/baselines/e0/summary.json
```
Expected: `summary.json` com `runs: 3`, `formFactor: "mobile"`, `throttlingMethod: "simulate"`. Manter o servidor rodando para a E0.2 (mesmo artefato).

- [ ] **Step 6: README (parte E0.1)** — preencher as seções **Estado**, **Ambiente** (OS, CPU, RAM, Node, pnpm, Chrome via `hostUserAgent`, Lighthouse via `lighthouseVersion`, `benchmarkIndex`), **Build** (`BUILD_ID`), **Bundle estático** (tabela de `static-bundle.json`), **Lighthouse** (tabela de `summary.json`), **Protocolo** (copiar a tabela "Protocolo de medição" acima com os valores resolvidos).

---

### E0.2 — Infraestrutura de teste e baseline com browser

### Task 0.2: Instalar e configurar infraestrutura

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`, `.gitignore`, `tsconfig.json`
- Create: `playwright.config.ts`, `tests/e2e/fixtures.ts`

**Interfaces:**
- Produces: `BASE_URL`, `LOCALES`, `WIDTHS`, `setLocale(context, locale)`, `collectPageErrors(page)`, `effectivelyHiddenText(page)`, `findOverflow(page)`, `headerBottom(page)`, `runningSystemAnimations(page, scope?)` em `tests/e2e/fixtures.ts`; scripts `test:unit`, `test:e2e`, `test:baseline`.

- [ ] **Step 1: Instalar devDependencies e browsers**

Run:
```bash
pnpm add -D @playwright/test @axe-core/playwright
pnpm exec playwright install chromium webkit
pnpm exec playwright --version
```
Expected: ambos em `devDependencies`; `dependencies` inalterado (`git diff package.json`). Registrar a versão do Playwright e do Chromium embutido no README (seção **Ambiente**).

- [ ] **Step 2: Scripts em `package.json`** — adicionar em `"scripts"`:
```json
"test:unit": "node --test \"tests/unit/**/*.test.ts\"",
"test:e2e": "playwright test",
"test:baseline": "playwright test --project=baseline"
```

- [ ] **Step 3: `tsconfig.json`** — em `compilerOptions`:
```json
"allowImportingTsExtensions": true
```
(Só os testes importam com extensão `.ts`; `src/` nunca.)

- [ ] **Step 4: `.gitignore`** — acrescentar:
```
# playwright
/test-results/
/playwright-report/
/blob-report/
/playwright/.cache/
# raw lighthouse runs (summaries are committed)
/docs/superpowers/baselines/*/raw/
```

- [ ] **Step 5: `playwright.config.ts`**

```ts
import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    // Serves the existing production build. Never builds; never `next dev`.
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, grepInvert: /@baseline/ },
    { name: "webkit-smoke", use: { ...devices["Desktop Safari"] }, grep: /@smoke/, grepInvert: /@baseline/ },
    { name: "baseline", use: { ...devices["Desktop Chrome"] }, grep: /@baseline/ },
  ],
});
```

- [ ] **Step 6: `tests/e2e/fixtures.ts`**

```ts
import type { BrowserContext, Page } from "@playwright/test";

export const BASE_URL = "http://localhost:3100";
export const LOCALES = ["pt-BR", "en-US"] as const;
export type TestLocale = (typeof LOCALES)[number];
export const WIDTHS = [320, 390, 768, 1024, 1440] as const;

export async function setLocale(context: BrowserContext, locale: TestLocale) {
  await context.addCookies([{ name: "portfolio-locale", value: locale, url: BASE_URL }]);
}

/** Collects uncaught exceptions and console errors for the lifetime of the page. */
export function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** Text-bearing elements inside <main> whose effective opacity (product of ancestors) is ~0. */
export async function effectivelyHiddenText(page: Page) {
  return page.evaluate(() => {
    const hidden: string[] = [];
    const main = document.querySelector("main");
    if (!main) return ["<main> not found"];
    for (const el of main.querySelectorAll<HTMLElement>("h1, h2, h3, p, li, a, dd, dt, td, th")) {
      if (!el.textContent?.trim()) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      let opacity = 1;
      for (let node: HTMLElement | null = el; node; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      if (opacity < 0.05) hidden.push(`${el.tagName.toLowerCase()}: ${el.textContent.trim().slice(0, 60)}`);
    }
    return hidden;
  });
}

/**
 * Elements whose real bounds leave the viewport horizontally and are not intentional bleed.
 * Ignored: elements inside [data-bleed], and elements clipped by an ancestor that is itself inside
 * the viewport (overflow-x hidden|clip). The page root wrapper (direct child of <body>) is NOT
 * accepted as a clipping ancestor: a clip there would mask bugs.
 */
export async function findOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const found: string[] = [];
    const clippedByAncestor = (el: Element) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (a.parentElement === document.body) return false;
        const ox = getComputedStyle(a).overflowX;
        if (ox === "hidden" || ox === "clip") {
          const r = a.getBoundingClientRect();
          if (r.left >= -1 && r.right <= vw + 1) return true;
        }
      }
      return false;
    };
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      if (el.closest("[data-bleed]")) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.position === "fixed") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if ((r.left < -1 || r.right > vw + 1) && !clippedByAncestor(el)) {
        const cls = [...el.classList].slice(0, 3).join(".");
        found.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""} [${Math.round(r.left)}..${Math.round(r.right)} / ${vw}]`);
      }
    }
    return { scrollOverflow: document.documentElement.scrollWidth > vw, elements: found };
  });
}

export async function headerBottom(page: Page) {
  return page.evaluate(() => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0);
}

/**
 * Running animations/transitions that belong to OUR motion system (scoped by selector).
 * Tests assert this contract instead of a global document.getAnimations(), which would also
 * see browser- or library-owned animations.
 */
export const SYSTEM_SCOPE = "[data-stage], [data-reveal], .diagram, .career-map, .proof-rail, .cycle-arc, .nav-indicator";
export async function runningSystemAnimations(page: Page, scope: string = SYSTEM_SCOPE) {
  return page.evaluate((selector) =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === "running")
      .map((animation) => (animation.effect as KeyframeEffect | null)?.target ?? null)
      .filter((target): target is Element => !!target && !!target.closest(selector))
      .map((target) => `${target.tagName.toLowerCase()}${target.getAttribute("data-layer") ? `[${target.getAttribute("data-layer")}]` : ""}`),
  scope);
}
```

- [ ] **Step 7:** `npx tsc --noEmit && pnpm lint` → exit 0.

### Task 0.3: Specs de invariantes contra o site atual (com expected failures)

**Files:** Create `tests/e2e/{smoke,nojs,overflow,axe,anchors,keyboard}.spec.ts`, `tests/e2e/axe-baseline.json`

**Interfaces:**
- Consumes: helpers de `fixtures.ts`.
- Produces: suíte base que as etapas seguintes estendem; anotações `EXPECTED-FAIL[E0→…]`.

- [ ] **Step 1: `smoke.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { LOCALES, collectPageErrors, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  test(`@smoke carrega em ${locale} sem erros de runtime`, async ({ page, context }) => {
    await setLocale(context, locale);
    const errors = collectPageErrors(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}
```

- [ ] **Step 2: `nojs.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { effectivelyHiddenText } from "./fixtures";

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("@smoke todo texto essencial fica visível", async ({ page }) => {
    test.fail(true, "EXPECTED-FAIL[E0→E1a]: Reveal com framer renderiza opacity:0 no SSR");
    await page.goto("/");
    expect(await effectivelyHiddenText(page)).toEqual([]);
  });
});

test("@smoke bundle bloqueado não esconde conteúdo", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1a]: Reveal com framer depende de hidratação");
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  expect(await effectivelyHiddenText(page)).toEqual([]);
});
```

- [ ] **Step 3: `overflow.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { LOCALES, WIDTHS, findOverflow, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  for (const width of WIDTHS) {
    test(`@smoke sem overflow acidental ${locale} @ ${width}px`, async ({ page, context }) => {
      await setLocale(context, locale);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const result = await findOverflow(page);
      expect.soft(result.scrollOverflow, "documento rola horizontalmente").toBe(false);
      expect(result.elements).toEqual([]);
    });
  }
}
```

- [ ] **Step 4: `axe.spec.ts`** + `tests/e2e/axe-baseline.json` com `[]`

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import knownRules from "./axe-baseline.json" with { type: "json" };
import { LOCALES, setLocale } from "./fixtures";

const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } } as const;

for (const locale of LOCALES) {
  for (const scheme of ["light", "dark"] as const) {
    for (const [name, viewport] of Object.entries(VIEWPORTS)) {
      test(`axe ${locale} ${scheme} ${name}: zero critical/serious novos`, async ({ page, context }) => {
        await setLocale(context, locale);
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.goto("/");
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const blocking = violations
          .filter((v) => v.impact === "critical" || v.impact === "serious")
          .filter((v) => !(knownRules as string[]).includes(v.id))
          .map((v) => `${v.id}: ${v.nodes.length} nós`);
        expect(blocking).toEqual([]);
      });
    }
  }
}
```
(As regras axe pré-existentes vão para `axe-baseline.json` — é uma allowlist registrada, não `test.fail`, porque o teste continua valendo para regras novas. Deve estar vazia na E8.)

- [ ] **Step 5: `anchors.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { headerBottom } from "./fixtures";

const NAV_TARGETS = ["#experiencia", "#capacidades", "#projetos", "#como-penso", "#sobre", "#contato"];
const CONTENT_TARGETS = ["#uniguacu", "#atlas", "#slingui", "#devbox"];

test.use({ viewport: { width: 1440, height: 900 } });

for (const target of [...NAV_TARGETS, ...CONTENT_TARGETS]) {
  test(`âncora ${target} existe e não fica sob o header`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${target}`);
    const el = page.locator(target);
    await expect(el).toHaveCount(1);
    const top = await el.evaluate((node) => node.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
  });
}
```

- [ ] **Step 6: `keyboard.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { headerBottom } from "./fixtures";

test.use({ viewport: { width: 1440, height: 900 } });

test("primeiro Tab foca o skip link", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1b]: skip link inexistente");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("href", "#conteudo");
});

test("foco nunca fica escondido sob o header sticky", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const problems: string[] = [];
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      return { inHeader: !!el.closest("header"), top: r.top, label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40) };
    });
    if (!info || info.inHeader) continue;
    if (info.top < (await headerBottom(page)) - 1) problems.push(info.label);
  }
  expect(problems).toEqual([]);
});
```

- [ ] **Step 7: Rodar contra o build da E0 (sem rebuild)**

Run:
```bash
cat .next/BUILD_ID   # deve ser o mesmo da Task 0.1 Step 2
pnpm test:e2e
```
Para cada teste **não anotado** que falhar, **não corrigir o site**:
- `overflow.spec.ts`: anotar só as combinações que falharam — `test.fail(width === X && locale === "Y", "EXPECTED-FAIL[E0→E1b]: overflow mascarado pela raiz (<elementos>)")` — e copiar a lista de elementos para o README (seção **Overflow**).
- `axe.spec.ts`: copiar os `id`s critical/serious para `axe-baseline.json` e para o README (seção **Axe**).
- `anchors.spec.ts` / `keyboard.spec.ts`: anotar com `EXPECTED-FAIL[E0→E1b]: <motivo>`.

Rodar de novo até a suíte ficar **verde** (com anotações). Expected: exit 0. Registrar cada anotação na tabela **Expected failures** do README.

### Task 0.4: Baseline com browser contra o build da E0

**Files:** Create `scripts/measure-page-weight.mjs`, `scripts/compare-baseline.mjs`, `tests/e2e/baseline-capture.spec.ts`, `docs/superpowers/baselines/e0/{page-weight.json,screens/*.jpg}`

**Interfaces:**
- Produces: `node scripts/measure-page-weight.mjs <url> <out.json>`; `node scripts/compare-baseline.mjs <baseDir> <candidateDir>` (exit 1 se orçamento violado; aviso se ambiente divergir).

- [ ] **Step 1: `scripts/measure-page-weight.mjs`**

```js
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";

const [, , url = "http://localhost:3100", out = "docs/superpowers/baselines/e0/page-weight.json"] = process.argv;
const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };

const browser = await chromium.launch();
const results = { buildId: (await readFile(".next/BUILD_ID", "utf8")).trim(), chromium: browser.version() };
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: "networkidle" });
  results[name] = await page.evaluate(() => {
    const entries = performance.getEntriesByType("resource");
    const sum = (test) => entries.filter((e) => test(e.name)).reduce((total, e) => total + e.encodedBodySize, 0);
    return {
      jsBytes: sum((n) => /\.js(\?|$)/.test(n)),
      cssBytes: sum((n) => /\.css(\?|$)/.test(n)),
      fontBytes: sum((n) => /\.(woff2?|ttf)(\?|$)/.test(n)),
      imageBytes: sum((n) => n.includes("/_next/image") || /\.(avif|webp|png|jpe?g|svg)(\?|$)/.test(n)),
      domNodes: document.getElementsByTagName("*").length,
    };
  });
  await page.close();
}
await browser.close();
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results, null, 2));
```

- [ ] **Step 2: `scripts/compare-baseline.mjs`**

```js
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

const [, , baseDir, candDir] = process.argv;
const load = async (dir, file) => JSON.parse(await readFile(join(dir, file), "utf8"));
const exists = (path) => access(path).then(() => true, () => false);
const [baseLh, candLh, baseW, candW] = await Promise.all([
  load(baseDir, "summary.json"), load(candDir, "summary.json"),
  load(baseDir, "page-weight.json"), load(candDir, "page-weight.json"),
]);

// Environment parity: comparisons across different tooling/machines are flagged, not silently trusted.
const chromeMajor = (ua) => ua.match(/Chrome\/(\d+)/)?.[1];
const warnings = [];
if (baseLh.environment.lighthouseVersion !== candLh.environment.lighthouseVersion) warnings.push(`Lighthouse ${baseLh.environment.lighthouseVersion} ≠ ${candLh.environment.lighthouseVersion}`);
if (chromeMajor(baseLh.environment.hostUserAgent) !== chromeMajor(candLh.environment.hostUserAgent)) warnings.push("Chrome major diferente");
if (Math.abs(candLh.environment.benchmarkIndex / baseLh.environment.benchmarkIndex - 1) > 0.2) warnings.push("benchmarkIndex difere > 20% (máquina/carga diferente)");
if (baseW.chromium.split(".")[0] !== candW.chromium.split(".")[0]) warnings.push("Chromium (Playwright) major diferente");

const rows = [];
const verdict = (delta, tolerance, higherIsBetter = false) => {
  const d = higherIsBetter ? -delta : delta;
  return d < -tolerance ? "melhorou" : d > tolerance ? "piorou" : "manteve";
};
const check = (name, base, cand, { tolerance, budget, higherIsBetter = false }) => {
  const delta = cand - base;
  rows.push({ métrica: name, base, candidato: cand, delta: Number(delta.toFixed(3)), veredito: verdict(delta, tolerance, higherIsBetter), orçamento: budget(cand, base) ? "ok" : "VIOLADO" });
};

for (const vp of ["mobile", "desktop"]) {
  check(`JS ${vp} (bytes gz)`, baseW[vp].jsBytes, candW[vp].jsBytes, { tolerance: 512, budget: (c, b) => c <= b + 5120 });
  check(`CSS ${vp} (bytes gz)`, baseW[vp].cssBytes, candW[vp].cssBytes, { tolerance: 256, budget: (c, b) => c <= b + 8192 });
  check(`DOM nodes ${vp}`, baseW[vp].domNodes, candW[vp].domNodes, { tolerance: 50, budget: () => true });
}
if ((await exists(join(baseDir, "static-bundle.json"))) && (await exists(join(candDir, "static-bundle.json")))) {
  const [bs, cs] = await Promise.all([load(baseDir, "static-bundle.json"), load(candDir, "static-bundle.json")]);
  check("Bundle estático JS (gz)", bs.js.gzip, cs.js.gzip, { tolerance: 512, budget: () => true });
  check("Bundle estático CSS (gz)", bs.css.gzip, cs.css.gzip, { tolerance: 256, budget: () => true });
}
check("LCP (ms)", baseLh.lcpMs, candLh.lcpMs, { tolerance: 100, budget: (c) => c <= 2000 });
check("CLS", baseLh.cls, candLh.cls, { tolerance: 0.005, budget: (c) => c <= 0.05 });
check("TBT (ms)", baseLh.tbtMs, candLh.tbtMs, { tolerance: 25, budget: (c, b) => c <= b + 50 });
check("Main thread (ms)", baseLh.mainThreadMs, candLh.mainThreadMs, { tolerance: 100, budget: (c, b) => c <= b * 1.1 });
check("Perf score", baseLh.performanceScore, candLh.performanceScore, { tolerance: 0.01, budget: () => true, higherIsBetter: true });
check("A11y score", baseLh.accessibilityScore, candLh.accessibilityScore, { tolerance: 0.01, budget: (c, b) => c >= b, higherIsBetter: true });

if (warnings.length) console.warn(`⚠ Ambiente divergente: ${warnings.join("; ")}`);
console.table(rows);
if (rows.some((r) => r.orçamento === "VIOLADO")) {
  console.error("Orçamento violado.");
  process.exit(1);
}
```

- [ ] **Step 3: Peso de página**

Run (servidor da Task 0.1 ainda no ar, mesmo `BUILD_ID`):
```bash
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e0/page-weight.json
```
Expected: `buildId` no JSON = `BUILD_ID` da Task 0.1.

- [ ] **Step 4: `tests/e2e/baseline-capture.spec.ts`**

```ts
import { test } from "@playwright/test";
import { setLocale } from "./fixtures";

const SHOTS = [
  { locale: "pt-BR", scheme: "light", width: 320 }, { locale: "pt-BR", scheme: "light", width: 390 },
  { locale: "pt-BR", scheme: "light", width: 768 }, { locale: "pt-BR", scheme: "light", width: 1024 },
  { locale: "pt-BR", scheme: "light", width: 1440 }, { locale: "pt-BR", scheme: "dark", width: 390 },
  { locale: "pt-BR", scheme: "dark", width: 1440 }, { locale: "en-US", scheme: "light", width: 1440 },
  { locale: "en-US", scheme: "dark", width: 390 },
] as const;

for (const shot of SHOTS) {
  test(`@baseline ${shot.locale} ${shot.scheme} ${shot.width}`, async ({ page, context }) => {
    await setLocale(context, shot.locale);
    await page.setViewportSize({ width: shot.width, height: 900 });
    await page.emulateMedia({ colorScheme: shot.scheme, reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: `docs/superpowers/baselines/${process.env.BASELINE_STAGE ?? "e0"}/screens/${shot.locale}-${shot.scheme}-${shot.width}.jpg`,
      fullPage: true, type: "jpeg", quality: 70,
    });
  });
}
```

Run: `pnpm test:baseline` → 9 arquivos `.jpg` em `docs/superpowers/baselines/e0/screens/`.

- [ ] **Step 5: Sanidade do compare**

Run: `node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e0`
Expected: tudo "manteve", sem aviso de ambiente. Se LCP/CLS do site atual já estiverem fora do alvo, o script acusa "VIOLADO" — registrar no README como **"baseline fora do alvo"** (o alvo continua valendo para a E8; o exit 1 aqui é esperado e documentado).

- [ ] **Step 6: Completar o README** — seções **Peso de página**, **Screenshots** (lista), **Overflow**, **Axe**, **Expected failures** (tabela teste → motivo → etapa), **Breakpoints** (resultado por largura × locale), **Como reproduzir** (comandos exatos da E0.1 e E0.2).

### Task 0.5: Validação e commit E0

- [ ] **Step 1: Validação**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:e2e && git diff --check && git diff --stat 47e14c2 -- src`
Expected: tudo exit 0; o último comando **vazio** (nenhum arquivo de produto alterado desde `47e14c2`).

- [ ] **Step 2: Commit**

```bash
git add package.json pnpm-lock.yaml .gitignore tsconfig.json playwright.config.ts tests scripts docs/superpowers/baselines/e0
git commit -m "test: add e2e infrastructure and phase 2 baseline" -m "Baseline measured against production build of 47e14c2 (BUILD_ID recorded in docs/superpowers/baselines/e0/README.md)."
```

**Critérios de aceite E0:** medições E0.1 feitas antes de qualquer mudança de dependência; todas as medições da E0 com o mesmo `BUILD_ID`; protocolo e ambiente documentados; suíte verde com expected failures registradas; nenhum arquivo em `src/` alterado; só devDependencies adicionadas.

---

## E1a — Política de motion, Reveal CSS, CountUp

**Objetivo:** Política única de motion publicada antes do primeiro paint; Reveal CSS-driven com fail-safe por elemento; CountUp sem framer e correto sem JS. Nenhuma mudança visual além de o conteúdo deixar de depender de JS.

**Dependências:** E0 commitada.

**Arquivos:** novos — `src/lib/motion/{policy.ts,store.ts,use-motion-policy.ts,in-view.ts}`, `src/components/motion/reveal-observer.tsx`, `src/styles/motion.css`, `tests/unit/policy.test.ts`, `tests/e2e/{motion-policy,reveal}.spec.ts`. Alterados — `src/app/layout.tsx`, `src/app/globals.css`, `src/components/shared/reveal.tsx`, `src/components/shared/count-up.tsx`, as 9 seções com `<Reveal>`, `tests/e2e/nojs.spec.ts`. **Não tocar:** `src/styles/tokens.css` (E1b), cards (exceto nada), `src/i18n/*`.

### Task 1.1: Política de motion e bootstrap (puro, TDD)

**Files:**
- Create: `src/lib/motion/policy.ts`, `tests/unit/policy.test.ts`

**Interfaces:**
- Produces:
  - `type AmbientPreference = "on" | "off"`; `type MotionPolicy = { reduced: boolean; ambient: AmbientPreference }`
  - `MOTION_STORAGE_KEY = "dag-ambient-motion"`, `ATTR_JS = "data-js"`, `ATTR_MOTION = "data-motion"`, `ATTR_AMBIENT = "data-ambient"`, `REDUCED_QUERY = "(prefers-reduced-motion: reduce)"`
  - `parseStoredAmbient(value: string | null | undefined): AmbientPreference | null`
  - `resolveMotionPolicy(input: { systemReduced: boolean; stored: AmbientPreference | null }): MotionPolicy`
  - `motionBootstrapScript: string`

- [ ] **Step 1: Escrever o teste que falha**

`tests/unit/policy.test.ts`:
```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ATTR_AMBIENT,
  ATTR_JS,
  ATTR_MOTION,
  motionBootstrapScript,
  parseStoredAmbient,
  resolveMotionPolicy,
  type AmbientPreference,
} from "../../src/lib/motion/policy.ts";

test("sem preferência salva, o ambiente segue o sistema", () => {
  assert.deepEqual(resolveMotionPolicy({ systemReduced: false, stored: null }), { reduced: false, ambient: "on" });
  assert.deepEqual(resolveMotionPolicy({ systemReduced: true, stored: null }), { reduced: true, ambient: "off" });
});

test("preferência salva prevalece apenas no eixo ambiente", () => {
  assert.deepEqual(resolveMotionPolicy({ systemReduced: true, stored: "on" }), { reduced: true, ambient: "on" });
  assert.deepEqual(resolveMotionPolicy({ systemReduced: false, stored: "off" }), { reduced: false, ambient: "off" });
});

test("mudança do sistema com a página aberta", () => {
  assert.equal(resolveMotionPolicy({ systemReduced: false, stored: null }).ambient, "on");
  assert.equal(resolveMotionPolicy({ systemReduced: true, stored: null }).ambient, "off");
  assert.equal(resolveMotionPolicy({ systemReduced: true, stored: "on" }).ambient, "on");
});

test("valores salvos inválidos são ignorados", () => {
  for (const value of [null, undefined, "", "ON", "true", "1", "off "]) {
    assert.equal(parseStoredAmbient(value), null);
  }
  assert.equal(parseStoredAmbient("on"), "on");
  assert.equal(parseStoredAmbient("off"), "off");
});

type Env = { reduced: boolean; stored: string | null; storageThrows?: boolean; matchMediaThrows?: boolean };

function runBootstrap(env: Env) {
  const attrs = new Map<string, string>();
  const fakeWindow = {
    matchMedia: () => {
      if (env.matchMediaThrows) throw new Error("no matchMedia");
      return { matches: env.reduced };
    },
    localStorage: {
      getItem: () => {
        if (env.storageThrows) throw new Error("SecurityError");
        return env.stored;
      },
    },
  };
  const fakeDocument = { documentElement: { setAttribute: (k: string, v: string) => attrs.set(k, v) } };
  new Function("window", "document", motionBootstrapScript)(fakeWindow, fakeDocument);
  return attrs;
}

test("bootstrap inline produz exatamente a mesma política que resolveMotionPolicy", () => {
  for (const reduced of [false, true]) {
    for (const stored of [null, "on", "off", "garbage"]) {
      const attrs = runBootstrap({ reduced, stored });
      const expected = resolveMotionPolicy({ systemReduced: reduced, stored: parseStoredAmbient(stored) });
      assert.equal(attrs.get(ATTR_JS), "");
      assert.equal(attrs.get(ATTR_MOTION), expected.reduced ? "reduced" : "full");
      assert.equal(attrs.get(ATTR_AMBIENT), expected.ambient satisfies AmbientPreference);
    }
  }
});

test("bootstrap não lança com localStorage ou matchMedia indisponíveis", () => {
  const blocked = runBootstrap({ reduced: true, stored: "on", storageThrows: true });
  assert.equal(blocked.get(ATTR_AMBIENT), "off");
  const noMedia = runBootstrap({ reduced: true, stored: null, matchMediaThrows: true });
  assert.equal(noMedia.get(ATTR_MOTION), "full");
  assert.equal(noMedia.get(ATTR_AMBIENT), "on");
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `pnpm test:unit`
Expected: FAIL — `Cannot find module '…/src/lib/motion/policy.ts'`.

- [ ] **Step 3: Implementar `src/lib/motion/policy.ts`**

```ts
export type AmbientPreference = "on" | "off";
export type MotionPolicy = { reduced: boolean; ambient: AmbientPreference };

export const MOTION_STORAGE_KEY = "dag-ambient-motion";
export const ATTR_JS = "data-js";
export const ATTR_MOTION = "data-motion";
export const ATTR_AMBIENT = "data-ambient";
export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export function parseStoredAmbient(value: string | null | undefined): AmbientPreference | null {
  return value === "on" || value === "off" ? value : null;
}

export function resolveMotionPolicy(input: {
  systemReduced: boolean;
  stored: AmbientPreference | null;
}): MotionPolicy {
  return {
    reduced: input.systemReduced,
    ambient: input.stored ?? (input.systemReduced ? "off" : "on"),
  };
}

const q = JSON.stringify;

// Inline in <head>, before first paint. Mirrors resolveMotionPolicy (parity is unit-tested).
// Must never throw: any failure leaves the page static and visible.
export const motionBootstrapScript = `(function(){try{var d=document.documentElement,r=false,s=null;try{r=window.matchMedia(${q(REDUCED_QUERY)}).matches}catch(e){}try{s=window.localStorage.getItem(${q(MOTION_STORAGE_KEY)})}catch(e){}if(s!=="on"&&s!=="off")s=null;d.setAttribute(${q(ATTR_JS)},"");d.setAttribute(${q(ATTR_MOTION)},r?"reduced":"full");d.setAttribute(${q(ATTR_AMBIENT)},s||(r?"off":"on"))}catch(e){}})();`;
```

- [ ] **Step 4: Rodar e ver passar**

Run: `pnpm test:unit`
Expected: PASS (6 testes).

### Task 1.2: Store, hook e observer compartilhado

**Files:**
- Create: `src/lib/motion/store.ts`, `src/lib/motion/use-motion-policy.ts`, `src/lib/motion/in-view.ts`

**Interfaces:**
- Consumes: `policy.ts`.
- Produces:
  - `store.ts`: `subscribe(listener: () => void): () => void`, `getSnapshot(): MotionPolicy`, `serverSnapshot: MotionPolicy`, `setAmbient(value: AmbientPreference): void`
  - `use-motion-policy.ts`: `useMotionPolicy(): MotionPolicy & { setAmbient(value: AmbientPreference): void }`
  - `in-view.ts`: `isInViewport(el: Element): boolean`, `observeOnce(el: Element, onEnter: () => void): () => void`

- [ ] **Step 1: `src/lib/motion/store.ts`**

```ts
import {
  ATTR_AMBIENT,
  ATTR_MOTION,
  MOTION_STORAGE_KEY,
  REDUCED_QUERY,
  parseStoredAmbient,
  resolveMotionPolicy,
  type AmbientPreference,
  type MotionPolicy,
} from "./policy";

const listeners = new Set<() => void>();
let snapshot: MotionPolicy | null = null;
let started = false;
// Fallback when localStorage is blocked: the choice still holds for this page.
let memoryStored: AmbientPreference | null = null;

function readStored(): AmbientPreference | null {
  try {
    return parseStoredAmbient(window.localStorage.getItem(MOTION_STORAGE_KEY));
  } catch {
    return null;
  }
}

function recompute() {
  const policy = resolveMotionPolicy({
    systemReduced: window.matchMedia(REDUCED_QUERY).matches,
    stored: readStored() ?? memoryStored,
  });
  const root = document.documentElement;
  root.setAttribute(ATTR_MOTION, policy.reduced ? "reduced" : "full");
  root.setAttribute(ATTR_AMBIENT, policy.ambient);
  if (snapshot?.reduced !== policy.reduced || snapshot?.ambient !== policy.ambient) {
    snapshot = policy;
    listeners.forEach((listener) => listener());
  }
}

function start() {
  if (started) return;
  started = true;
  window.matchMedia(REDUCED_QUERY).addEventListener("change", recompute);
  window.addEventListener("storage", (event) => {
    if (event.key === MOTION_STORAGE_KEY) recompute();
  });
  recompute();
}

export function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): MotionPolicy {
  if (!snapshot) {
    const root = document.documentElement;
    snapshot = {
      reduced: root.getAttribute(ATTR_MOTION) === "reduced",
      ambient: root.getAttribute(ATTR_AMBIENT) === "off" ? "off" : "on",
    };
  }
  return snapshot;
}

export const serverSnapshot: MotionPolicy = { reduced: false, ambient: "on" };

export function setAmbient(value: AmbientPreference) {
  memoryStored = value;
  try {
    window.localStorage.setItem(MOTION_STORAGE_KEY, value);
  } catch {
    // Storage blocked: memoryStored keeps the choice for this page.
  }
  recompute();
}
```

- [ ] **Step 2: `src/lib/motion/use-motion-policy.ts`**

```ts
"use client";

import { useSyncExternalStore } from "react";

import { getSnapshot, serverSnapshot, setAmbient, subscribe } from "@/lib/motion/store";

export function useMotionPolicy() {
  const policy = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  return { ...policy, setAmbient };
}
```

- [ ] **Step 3: `src/lib/motion/in-view.ts`**

```ts
// One shared IntersectionObserver for every "enter once" consumer (Reveal, CountUp, diagrams, Hero intro).
const callbacks = new Map<Element, () => void>();
let observer: IntersectionObserver | null = null;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callback = callbacks.get(entry.target);
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
        callback?.();
      }
    },
    // threshold 0 + bottom margin: tall elements still trigger when their top crosses 90% of the viewport.
    { rootMargin: "0px 0px -10% 0px", threshold: 0 },
  );
  return observer;
}

export function isInViewport(el: Element) {
  const rect = el.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

export function observeOnce(el: Element, onEnter: () => void) {
  callbacks.set(el, onEnter);
  getObserver().observe(el);
  return () => {
    callbacks.delete(el);
    observer?.unobserve(el);
  };
}
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

### Task 1.3: Bootstrap no layout + RevealObserver

**Files:**
- Modify: `src/app/layout.tsx`
- Create: `src/components/motion/reveal-observer.tsx`

**Interfaces:**
- Consumes: `motionBootstrapScript`, `useMotionPolicy`, `isInViewport`, `observeOnce`.
- Produces: `<RevealObserver />` (montado uma vez); atributo `data-reveal` com estados `"" | "instant" | "pending" | "in"`.

- [ ] **Step 1: `src/components/motion/reveal-observer.tsx`**

```tsx
"use client";

import { useEffect } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

/**
 * Per-element fail-safe: only elements this observer registers ever become "pending" (hidden by CSS).
 * Anything it never sees — no JS, failed bundle, nodes added by a later RSC render — stays visible.
 */
export function RevealObserver() {
  useMotionPolicy(); // starts the policy store so live reduced-motion changes reach <html>

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    for (const el of document.querySelectorAll<HTMLElement>('[data-reveal=""]')) {
      if (isInViewport(el)) {
        el.dataset.reveal = "instant";
        continue;
      }
      el.dataset.reveal = "pending";
      const stop = observeOnce(el, () => {
        el.dataset.reveal = "in";
      });
      cleanups.push(() => {
        stop();
        if (el.dataset.reveal === "pending") el.dataset.reveal = "";
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return null;
}
```

- [ ] **Step 2: `src/app/layout.tsx`** — adicionar imports e `<head>`; montar o observer.

```tsx
import { RevealObserver } from "@/components/motion/reveal-observer";
import { motionBootstrapScript } from "@/lib/motion/policy";
```
Dentro de `<html …>` antes de `<body>`:
```tsx
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootstrapScript }} />
      </head>
```
Dentro de `<ThemeProvider>` depois de `{children}`:
```tsx
          <RevealObserver />
```

### Task 1.4: CSS de motion e Reveal sem framer

**Files:**
- Create: `src/styles/motion.css`
- Modify: `src/app/globals.css`, `src/components/shared/reveal.tsx`, 9 seções (lista abaixo)

**Interfaces:**
- Produces: `<Reveal className? index? as?>` (server component); CSS vars `--motion-*`, `--ease-*`, `--i`.

- [ ] **Step 1: `src/styles/motion.css`**

```css
:root {
  --motion-instant: 120ms;
  --motion-quick: 200ms;
  --motion-base: 400ms;
  --motion-reveal: 600ms;
  --motion-draw: 1000ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  /* CSS approximation of the `settle` spring (stiffness 120 / damping 18). */
  --ease-settle: cubic-bezier(0.34, 1.36, 0.64, 1);
  --reveal-distance: 12px;
  --stagger-step: 50ms;
  --stagger-max: 200ms;
}

@media (min-width: 768px) {
  :root {
    --reveal-distance: 16px;
    --stagger-max: 300ms;
  }
}

/* Smooth anchor scrolling only when motion is allowed (policy, not the raw media query). */
html[data-motion="full"] {
  scroll-behavior: smooth;
}

/* Reveal: only "pending" (set by RevealObserver) is ever hidden. */
html[data-js][data-motion="full"] [data-reveal="pending"] {
  opacity: 0;
  translate: 0 var(--reveal-distance);
}

html[data-js][data-motion="full"] [data-reveal="in"] {
  transition:
    opacity var(--motion-reveal) var(--ease-out),
    translate var(--motion-reveal) var(--ease-out);
  transition-delay: min(calc(var(--i, 0) * var(--stagger-step)), var(--stagger-max));
}

@media print {
  [data-reveal] {
    opacity: 1 !important;
    translate: none !important;
  }
}
```

- [ ] **Step 2: `src/app/globals.css`** — depois de `@import "../styles/tokens.css";`:
```css
@import "../styles/motion.css";
```
E em `@layer base` substituir `@apply scroll-smooth font-sans;` por `@apply font-sans;` (smooth agora vem da política).

- [ ] **Step 3: Reescrever `src/components/shared/reveal.tsx`** (sem `"use client"`, sem framer):

```tsx
import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger position; delay = min(index × 50ms, cap). */
  index?: number;
  as?: "div" | "li";
};

export function Reveal({ children, className, index = 0, as: Tag = "div" }: RevealProps) {
  return (
    <Tag data-reveal="" className={className} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
```

- [ ] **Step 4: Migrar as chamadas** — regra: `delay={d}` → `index={Math.round(d / 0.05)}` em expressão literal; sem `delay` → sem `index`. Mapeamento exato:

| Arquivo:linha | Antes | Depois |
|---|---|---|
| `beyond-code-section.tsx:37` | `delay={0.05}` | `index={1}` |
| `about-section.tsx:26` | `delay={0.06}` | `index={1}` |
| `capabilities-section.tsx:40` | `delay={0.05 * index}` | `index={index}` |
| `thinking-section.tsx:26` | `delay={0.05 * (index % 3)}` | `index={index % 3}` |
| `proof-section.tsx:33` | `delay={0.06 * index}` | `index={index}` |
| `hero-section.tsx:23` | `<Reveal className="space-y-5 sm:space-y-7">` | `<div className="space-y-5 sm:space-y-7">` (Hero não usa Reveal: headline visível no primeiro paint) |
| `hero-section.tsx:65` | `<Reveal delay={0.08}>` | `<div>` (idem) |
| `projects-section.tsx:26` | `delay={0.05 * (index % 2)}` | `index={index % 2}` |
| `projects-section.tsx:44` | `delay={0.04 * index}` | `index={index}` |
| `experience-section.tsx:55` | `delay={0.05}` | `index={1}` |

Ajustar o fechamento `</Reveal>` → `</div>` nas duas linhas do Hero e remover o import de `Reveal` em `hero-section.tsx`.

- [ ] **Step 5: Verificar ausência de framer em componentes**

Run: `grep -rn "framer-motion" src`
Expected: apenas `src/components/shared/count-up.tsx` (resolvido na próxima task).

### Task 1.5: CountUp sem framer e correto sem JS

**Files:** Modify `src/components/shared/count-up.tsx`

**Interfaces:**
- Consumes: `isInViewport`, `observeOnce`, `useMotionPolicy`.
- Produces: `CountUp` com a mesma API (`to`, `suffix?`, `duration?`, `className?`); SSR renderiza o valor final.

- [ ] **Step 1: Reescrever**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";
import { cn } from "@/lib/utils";

type CountUpProps = {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
};

function easeOutQuint(progress: number) {
  return 1 - Math.pow(1 - progress, 5);
}

/** SSR and no-JS render the final value; the count only replays for values the visitor has not seen yet. */
export function CountUp({ to, suffix = "", duration = 950, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const { reduced } = useMotionPolicy();
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || isInViewport(el)) return;

    let frameId = 0;
    setValue(0);
    const stop = observeOnce(el, () => {
      let start: number | null = null;
      const tick = (now: number) => {
        start ??= now;
        const progress = Math.min((now - start) / duration, 1);
        setValue(Math.round(to * easeOutQuint(progress)));
        if (progress < 1) frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    });

    return () => {
      stop();
      cancelAnimationFrame(frameId);
      setValue(to);
    };
  }, [duration, reduced, to]);

  return (
    <span ref={ref} className={cn("inline-block tabular-nums", className)}>
      {value}
      {suffix}
    </span>
  );
}
```

- [ ] **Step 2: Confirmar que framer-motion não é mais importado**

Run: `grep -rn "framer-motion" src`
Expected: nenhuma ocorrência. (A dependência permanece em `package.json`: a E2 usa os hooks.)

### Task 1.6: E2E da política e do Reveal

**Files:**
- Create: `tests/e2e/motion-policy.spec.ts`, `tests/e2e/reveal.spec.ts`
- Modify: `tests/e2e/nojs.spec.ts` (remover as duas anotações `test.fail`)

- [ ] **Step 1: `tests/e2e/motion-policy.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./fixtures";

const readPolicy = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return { js: root.hasAttribute("data-js"), motion: root.dataset.motion, ambient: root.dataset.ambient };
  });

test("@smoke bootstrap publica a política mesmo com o bundle bloqueado", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
});

test("primeira visita com reduced motion começa com ambiente off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "off" });
});

test("preferência salva prevalece só no eixo ambiente", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("dag-ambient-motion", "on"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "on" });
});

test("mudança de reduced motion com a página aberta", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "off" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
});

test("blocked storage: localStorage que lança não quebra a página", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new Error("SecurityError");
    };
  });
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: `tests/e2e/reveal.spec.ts`**

```ts
import { expect, test, type Page } from "@playwright/test";
import { effectivelyHiddenText, headerBottom, runningSystemAnimations } from "./fixtures";

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForFunction(
      () => [...document.querySelectorAll('[data-reveal="pending"]')].every((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9),
    );
  }
}

test("acima da dobra fica 'instant'; abaixo fica 'pending' até entrar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const states = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")].map((el) => ({
      state: el.dataset.reveal,
      above: el.getBoundingClientRect().top < window.innerHeight,
    })),
  );
  expect(states.filter((s) => s.above).every((s) => s.state === "instant")).toBe(true);
  expect(states.filter((s) => !s.above).every((s) => s.state === "pending")).toBe(true);
  await scrollThrough(page);
  await expect.poll(() => page.locator('[data-reveal="pending"]').count()).toBe(0);
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("reduced motion: nada fica escondido e nenhuma animação do sistema roda", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await effectivelyHiddenText(page)).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // Contract: only our system (Reveal etc.), not a global document.getAnimations().
  expect(await runningSystemAnimations(page, "[data-reveal]")).toEqual([]);
});

test("deep link: alvo visível imediatamente e fora do header", async ({ page }) => {
  await page.goto("/#capacidades");
  await page.waitForLoadState("networkidle");
  const target = page.locator("#capacidades");
  const hidden = await target.evaluate((el) =>
    [...el.querySelectorAll<HTMLElement>("[data-reveal]")].filter((n) => n.getBoundingClientRect().top < window.innerHeight && n.dataset.reveal === "pending").length,
  );
  expect(hidden).toBe(0);
  expect(await target.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
});

test("print media shows everything", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.emulateMedia({ media: "print" });
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("locale switch keeps content visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "en-US" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await scrollThrough(page);
  await expect.poll(() => page.locator('[data-reveal="pending"]').count()).toBe(0);
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("CountUp sem JS mostra o valor final", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("main").getByText("300+", { exact: false }).first()).toBeVisible();
  // CountUp renders <span class="… tabular-nums">; without JS it must hold the final value, never 0.
  await expect(page.locator("main span.tabular-nums", { hasText: /^0\+?$/ })).toHaveCount(0);
  await expect(page.locator("main span.tabular-nums").first()).not.toHaveText("0");
  await context.close();
});
```

- [ ] **Step 3: Remover as anotações `test.fail` de `nojs.spec.ts`** (os dois testes devem passar agora).

- [ ] **Step 4: Validação**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check`
Expected: tudo verde. Se um teste anotado com `test.fail` em E0 (de outra etapa) passar inesperadamente, **não** remover a anotação aqui — registrar e deixar para a etapa dona.

- [ ] **Step 5: Commit E1a**

```bash
git add src/lib/motion src/components/motion src/styles/motion.css src/app/layout.tsx src/app/globals.css src/components/shared src/components/sections tests
git commit -m "feat(motion): add motion policy, css-driven reveal and fail-safe count-up" -m "Fixes expected failure: sem JavaScript › todo texto essencial fica visível" -m "Fixes expected failure: bundle bloqueado não esconde conteúdo"
```

**Critérios de aceite E1a:** unit 6/6; `nojs` sem anotações e verde; conteúdo visível sem JS/bundle/reduced/print; política publicada antes do paint com bundle bloqueado; nenhum import de framer-motion em `src/`; visual idêntico ao E0 exceto ausência do fade no Hero.

---

## E1b — Tokens, fundo, correções de a11y e layout

**Objetivo:** Neutros quentes, tokens `--pillar-*`, glows reduzidos; skip link; `scroll-padding-top`; remoção do `overflow-x-clip` da raiz com correção local dos overflows. **Gate G1.**

**Dependências:** E1a.

**Arquivos:** alterados — `src/styles/tokens.css`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/layout/section-wrapper.tsx`, `src/components/cards/experience-card.tsx`, `src/components/cards/project-card.tsx`, `src/i18n/types.ts`, `src/i18n/locales/{pt-BR,en-US}.ts`, componentes apontados pelo overflow do E0; novos — `tests/unit/contrast.test.ts`; testes alterados — `keyboard.spec.ts`, `anchors.spec.ts`, `overflow.spec.ts` (remover anotações). **Não tocar:** componentes não apontados pelo audit; `src/lib/motion/*`.

### Task 1.7: Tokens de cor e pillars

**Files:** Modify `src/styles/tokens.css`, `src/app/globals.css`

**Interfaces:**
- Produces: `--pillar-web|mobile|product|ai` (CSS) e classes Tailwind `text-pillar-*`, `bg-pillar-*`, `border-pillar-*`, `stroke-pillar-*`.

- [ ] **Step 1: Light (`:root`)** — substituir somente estas linhas:
```css
  --background: oklch(0.975 0.006 85);
  --card: oklch(0.988 0.005 85);
  --popover: oklch(0.988 0.005 85);
  --secondary: oklch(0.955 0.008 85);
  --muted: oklch(0.948 0.007 85);
  --border: oklch(0.885 0.01 85);
  --input: oklch(0.895 0.01 85);
  --sidebar: oklch(0.985 0.005 85);
  --sidebar-accent: oklch(0.948 0.007 85);
  --sidebar-border: oklch(0.885 0.01 85);
  --surface-glow: oklch(0.74 0.111 190 / 0.08);
  --pillar-web: var(--accent);
  --pillar-mobile: oklch(0.6 0.13 160);
  --pillar-product: oklch(0.66 0.14 70);
  --pillar-ai: oklch(0.56 0.16 295);
```

- [ ] **Step 2: Dark (`.dark`)** — substituir somente estas linhas:
```css
  --background: oklch(0.17 0.006 60);
  --card: oklch(0.21 0.007 60);
  --popover: oklch(0.21 0.007 60);
  --primary-foreground: oklch(0.19 0.006 60);
  --secondary: oklch(0.25 0.007 60);
  --muted: oklch(0.25 0.007 60);
  --muted-foreground: oklch(0.75 0.01 70);
  --sidebar: oklch(0.19 0.006 60);
  --sidebar-primary-foreground: oklch(0.19 0.006 60);
  --sidebar-accent: oklch(0.25 0.007 60);
  --surface-glow: oklch(0.79 0.122 190 / 0.1);
  --pillar-web: var(--accent);
  --pillar-mobile: oklch(0.76 0.13 160);
  --pillar-product: oklch(0.82 0.13 78);
  --pillar-ai: oklch(0.72 0.14 295);
```

- [ ] **Step 3: Fundo do body** — em `tokens.css`, `@layer base body`, remover a segunda camada `radial-gradient(circle at 88% 12%, …)`. Em `src/app/page.tsx`, no div absoluto de gradiente, trocar `/_0.22` por `/_0.12` e `/_0.14` por `/_0.08`.

- [ ] **Step 4: Expor pillars ao Tailwind** — em `globals.css`, dentro de `@theme inline`, adicionar:
```css
  --color-pillar-web: var(--pillar-web);
  --color-pillar-mobile: var(--pillar-mobile);
  --color-pillar-product: var(--pillar-product);
  --color-pillar-ai: var(--pillar-ai);
```

### Task 1.8: Contraste dos pillars como gráfico (≥ 3:1) — TDD

**Files:** Create `tests/unit/contrast.test.ts`

**Interfaces:** Consumes os valores literais de `tokens.css` (lidos do arquivo).

- [ ] **Step 1: Escrever o teste**

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// OKLCH → linear sRGB → relative luminance (WCAG). Gamut-clipped.
function oklchToLuminance(l: number, c: number, hDeg: number) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const r = clamp(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_);
  const g = clamp(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_);
  const bl = clamp(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

const css = readFileSync("src/styles/tokens.css", "utf8");
const [lightBlock, darkBlock] = css.split(".dark {");

function token(block: string, name: string) {
  const match = block.match(new RegExp(`--${name}:\\s*oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)`));
  assert.ok(match, `token --${name} não encontrado`);
  return oklchToLuminance(Number(match[1]), Number(match[2]), Number(match[3]));
}

const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

for (const [theme, block] of [["light", lightBlock], ["dark", darkBlock]] as const) {
  for (const pillar of ["pillar-mobile", "pillar-product", "pillar-ai", "accent"]) {
    test(`${theme}: ${pillar} ≥ 3:1 contra background e card`, () => {
      for (const surface of ["background", "card"]) {
        const value = ratio(token(block, pillar), token(block, surface));
        assert.ok(value >= 3, `${pillar} vs ${surface} = ${value.toFixed(2)}:1`);
      }
    });
  }
}
```

- [ ] **Step 2: Rodar**

Run: `pnpm test:unit`
Expected: PASS. Se algum par falhar, ajustar **apenas o L** do pillar (light: diminuir; dark: aumentar) em passos de 0.02 até passar, e registrar os valores finais para o G1.

### Task 1.9: Skip link, scroll-padding e overflow

**Files:** Modify `src/app/page.tsx`, `src/app/globals.css`, `src/components/layout/section-wrapper.tsx`, `src/components/cards/experience-card.tsx`, `src/components/cards/project-card.tsx`, `src/i18n/types.ts`, `src/i18n/locales/pt-BR.ts`, `src/i18n/locales/en-US.ts`, componentes do audit

- [ ] **Step 1: i18n** — `types.ts`, em `common.accessibility`, adicionar `skipToContent: string;`. pt-BR: `skipToContent: "Pular para o conteúdo",`; en-US: `skipToContent: "Skip to content",`.

- [ ] **Step 2: `page.tsx`**
  - Raiz: `<div className="relative overflow-x-clip">` → `<div className="relative">`.
  - Antes de `<SiteHeader …/>`:
```tsx
      <a href="#conteudo" className="skip-link">
        {content.common.accessibility.skipToContent}
      </a>
```
  - `<main>` → `<main id="conteudo" tabIndex={-1} className="outline-none">`.

- [ ] **Step 3: `globals.css`** em `@layer base`:
```css
  html {
    @apply font-sans;
    scroll-padding-top: 7rem;
  }
```
e em `@layer components` (fim do arquivo `tokens.css`):
```css
  .skip-link {
    @apply sr-only;
  }
  .skip-link:focus-visible {
    @apply not-sr-only fixed top-3 left-3 z-[60] rounded-full bg-foreground px-4 py-3 text-sm font-semibold text-background;
  }
```

- [ ] **Step 4: Fonte única de offset de âncora** — remover `scroll-mt-28` de `section-wrapper.tsx`, de `cardClassName` em `experience-card.tsx` e de `SelectedProjectCard` em `project-card.tsx` (o `scroll-padding-top` do `html` cobre âncoras **e** foco).

- [ ] **Step 5: Corrigir overflow** — `pnpm build && pnpm test:e2e --grep "overflow"` sem as anotações. Para cada elemento listado: conter no **wrapper do próprio componente** (`overflow-x-clip` no wrapper decorativo, ou reduzir `-inset-*`/largura). Nunca reintroduzir clip na raiz. Registrar cada correção em `docs/superpowers/baselines/e1/notes.md` (arquivo:linha → correção).

- [ ] **Step 6: Remover anotações** de `keyboard.spec.ts` (skip link), `anchors.spec.ts` e `overflow.spec.ts` que agora passam.

- [ ] **Step 7: Validação + medição + screenshots G1**

Run:
```bash
npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check
pnpm start --port 3100   # background
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e1/static-bundle.json
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e1/page-weight.json
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e1/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e1/raw docs/superpowers/baselines/e1/summary.json
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e1
BASELINE_STAGE=e1 pnpm test:baseline
```
Expected: compare sem "VIOLADO"; JS deve **cair** (framer fora do bundle).

- [ ] **Step 8: GATE G1 — parar.** Apresentar ao usuário: screenshots `e1/screens` lado a lado com `e0/screens` (light/dark, 390/1440), valores OKLCH finais, tabela do compare. Aguardar aprovação. Ajustes pedidos → só em `tokens.css` → repetir Step 7.

- [ ] **Step 9: Commit E1b**

```bash
git add src tests docs/superpowers/baselines/e1
git commit -m "feat(theme): warm neutrals, pillar tokens, skip link and overflow fixes" -m "Fixes expected failure: primeiro Tab foca o skip link" -m "Fixes expected failures: <listar cada teste de overflow/anchors/keyboard anotado na E0 e corrigido aqui>"
```

**Performance gate E1:** JS ≤ E0 (esperado < E0); CSS ≤ E0 + 8 KB; LCP/CLS/TBT dentro dos orçamentos.
**Critérios de aceite E1b:** contraste unit verde; skip link é o 1º Tab; nenhuma âncora/foco sob o header; overflow 0 em 320–1440 sem clip na raiz; axe sem críticos/sérios novos; G1 aprovado.

---

## E2a — Hero estrutural

**Objetivo:** Instrumento do ciclo de trabalho (§3) **estático**: geometria declarativa, SVG, foto, labels, pillars-link, responsividade estrutural, estado final (que é também o estado de reduced motion e sem JS) e acessibilidade estrutural. **Nenhum** intro, ambiente, toggle, pointer ou saída por scroll.

**Dependências:** E1b aprovada (G1).

**Arquivos:** novos — `src/components/hero/{instrument-geometry.ts,hero-instrument.tsx}`, `src/styles/instrument.css`, `tests/unit/instrument-geometry.test.ts`, `tests/e2e/hero-structure.spec.ts`. Alterados — `src/components/sections/hero-section.tsx`, `src/app/globals.css`, `src/i18n/{types.ts,locales/pt-BR.ts,locales/en-US.ts}`, `src/components/cards/{project-card,capability-card}.tsx`, `src/components/sections/capabilities-section.tsx`, `next.config.ts`, `tests/e2e/anchors.spec.ts`. Removido — `src/assets/images/profile/diogo-gulhak.png` se não referenciado. **Não tocar:** demais seções, `src/lib/motion/*`, framer-motion.

### Task 2.1: Conteúdo i18n estrutural do instrumento

**Files:** Modify `src/i18n/types.ts`, `src/i18n/locales/pt-BR.ts`, `src/i18n/locales/en-US.ts`

**Interfaces:**
- Produces: `SiteContent["hero"]["instrument"]` (o campo `motion` entra só na E2b):
```ts
instrument: {
  caption: string;
  phases: { idea: string; build: string; release: string; evolve: string };
  pillars: Record<"web" | "mobile" | "product" | "ai", { label: string; destination: string }>;
};
```

- [ ] **Step 1: Tipo** — em `types.ts`, dentro de `hero`, adicionar o bloco acima.

- [ ] **Step 2: pt-BR** — dentro de `hero`:
```ts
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
    },
```

- [ ] **Step 3: en-US** — dentro de `hero`:
```ts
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
    },
```

- [ ] **Step 4:** `npx tsc --noEmit` → exit 0.

### Task 2.2: Geometria declarativa (puro, TDD)

**Files:** Create `src/components/hero/instrument-geometry.ts`, `tests/unit/instrument-geometry.test.ts`

**Interfaces:**
- Produces:
  - `type PhaseId = "idea" | "build" | "release" | "evolve"`; `type PillarId = "web" | "mobile" | "product" | "ai"`
  - `GEOMETRY: { viewBox: 440; center: 220; radius: { gradOuter; gradMinorInner; gradMajorInner; phase; phaseLabel; pillar; photo }; gapDeg: 4; ticksPerPhase: { base: 6; lg: 12 } }`
  - `PHASES: ReadonlyArray<{ id: PhaseId; startDeg: number; endDeg: number; midDeg: number }>`
  - `PILLARS: ReadonlyArray<{ id: PillarId; angleDeg: number; target: string }>`
  - `polar(angleDeg: number, radius: number): { x: number; y: number }`
  - `arcPath(radius: number, startDeg: number, endDeg: number): string`
  - `closurePath(): string`
  - `toPercent(point: { x: number; y: number }): { x: number; y: number }`
  - `buildTicks(): Array<{ angle: number; major: boolean; fine: boolean }>`

- [ ] **Step 1: Teste que falha**

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  GEOMETRY,
  PHASES,
  PILLARS,
  arcPath,
  buildTicks,
  polar,
  toPercent,
} from "../../src/components/hero/instrument-geometry.ts";

test("arcos cobrem 360° menos os gaps, em ordem horária a partir do topo", () => {
  assert.deepEqual(PHASES.map((p) => p.id), ["idea", "build", "release", "evolve"]);
  const covered = PHASES.reduce((sum, p) => sum + (p.endDeg - p.startDeg), 0);
  assert.equal(covered, 360 - PHASES.length * GEOMETRY.gapDeg);
  assert.equal(PHASES[0].startDeg, GEOMETRY.gapDeg / 2);
});

test("ticks maiores coincidem com as fronteiras das fases", () => {
  const ticks = buildTicks();
  assert.equal(ticks.length, 4 * GEOMETRY.ticksPerPhase.lg);
  assert.deepEqual(ticks.filter((t) => t.major).map((t) => t.angle), [0, 90, 180, 270]);
  assert.equal(ticks.filter((t) => !t.fine).length, 4 * GEOMETRY.ticksPerPhase.base);
});

test("nenhum pillar fica numa fronteira de fase", () => {
  for (const pillar of PILLARS) {
    for (const boundary of [0, 90, 180, 270, 360]) {
      assert.ok(Math.abs(pillar.angleDeg - boundary) >= 10, `${pillar.id} perto de ${boundary}°`);
    }
  }
});

test("labels e nós ficam dentro do quadro (0–100%)", () => {
  const points = [
    ...PHASES.map((p) => polar(p.midDeg, GEOMETRY.radius.phaseLabel)),
    ...PILLARS.map((p) => polar(p.angleDeg, GEOMETRY.radius.pillar)),
  ];
  for (const point of points) {
    const pct = toPercent(point);
    assert.ok(pct.x >= 0 && pct.x <= 100 && pct.y >= 0 && pct.y <= 100, JSON.stringify(pct));
  }
});

test("polar: 0° é o topo e cresce no sentido horário", () => {
  const { center, radius } = GEOMETRY;
  assert.deepEqual(polar(0, radius.phase), { x: center, y: center - radius.phase });
  const east = polar(90, radius.phase);
  assert.ok(Math.abs(east.x - (center + radius.phase)) < 1e-9 && Math.abs(east.y - center) < 1e-9);
});

test("arcPath usa large-arc apenas acima de 180°", () => {
  assert.match(arcPath(100, 0, 90), / 0 0 1 /);
  assert.match(arcPath(100, 0, 200), / 0 1 1 /);
});

test("raios mantêm a hierarquia de camadas", () => {
  const r = GEOMETRY.radius;
  assert.ok(r.photo < r.pillar && r.pillar < r.phase && r.phase < r.gradMajorInner);
  assert.ok(r.gradMajorInner < r.gradMinorInner && r.gradMinorInner < r.gradOuter && r.gradOuter < GEOMETRY.center);
});
```

- [ ] **Step 2:** `pnpm test:unit` → FAIL (módulo inexistente).

- [ ] **Step 3: Implementar**

```ts
export type PhaseId = "idea" | "build" | "release" | "evolve";
export type PillarId = "web" | "mobile" | "product" | "ai";

// Gate G2: radii, pillar angles and photo size are calibrated here and only here.
export const GEOMETRY = {
  viewBox: 440,
  center: 220,
  radius: {
    gradOuter: 196,
    gradMinorInner: 189,
    gradMajorInner: 180,
    phase: 170,
    phaseLabel: 206,
    pillar: 141,
    photo: 112,
  },
  gapDeg: 4,
  ticksPerPhase: { base: 6, lg: 12 },
} as const;

const PHASE_IDS: PhaseId[] = ["idea", "build", "release", "evolve"];

export const PHASES = PHASE_IDS.map((id, index) => {
  const startDeg = index * 90 + GEOMETRY.gapDeg / 2;
  const endDeg = (index + 1) * 90 - GEOMETRY.gapDeg / 2;
  return { id, startDeg, endDeg, midDeg: index * 90 + 45 };
});

// Domains, not phases: deliberately off the phase mid-points and boundaries.
export const PILLARS: ReadonlyArray<{ id: PillarId; angleDeg: number; target: string }> = [
  { id: "web", angleDeg: 22, target: "#uniguacu" },
  { id: "mobile", angleDeg: 118, target: "#atlas" },
  { id: "product", angleDeg: 202, target: "#capacidades-product" },
  { id: "ai", angleDeg: 298, target: "#clawdex" },
];

export function polar(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: GEOMETRY.center + radius * Math.sin(rad),
    y: GEOMETRY.center - radius * Math.cos(rad),
  };
}

export function arcPath(radius: number, startDeg: number, endDeg: number) {
  const start = polar(startDeg, radius);
  const end = polar(endDeg, radius);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/** Arrow from the end of "evolve" back into "idea": the cycle continues after release. */
export function closurePath() {
  const r = GEOMETRY.radius.phase;
  const from = polar(360 - GEOMETRY.gapDeg / 2 - 6, r);
  const to = polar(GEOMETRY.gapDeg / 2 + 2, r);
  const tip = polar(GEOMETRY.gapDeg / 2 + 2, r - 6);
  return `M ${from.x} ${from.y} A ${r} ${r} 0 0 1 ${to.x} ${to.y} L ${tip.x} ${tip.y}`;
}

export function toPercent(point: { x: number; y: number }) {
  return { x: (point.x / GEOMETRY.viewBox) * 100, y: (point.y / GEOMETRY.viewBox) * 100 };
}

export function buildTicks() {
  const total = 4 * GEOMETRY.ticksPerPhase.lg;
  const step = 360 / total;
  const keepEvery = GEOMETRY.ticksPerPhase.lg / GEOMETRY.ticksPerPhase.base;
  return Array.from({ length: total }, (_, i) => ({
    angle: i * step,
    major: i % GEOMETRY.ticksPerPhase.lg === 0,
    fine: i % keepEvery !== 0,
  }));
}
```

- [ ] **Step 4:** `pnpm test:unit` → PASS.

### Task 2.3: Instrumento estático (server) + CSS estrutural

**Files:** Create `src/components/hero/hero-instrument.tsx`, `src/styles/instrument.css`; Modify `src/app/globals.css`

**Interfaces:**
- Consumes: geometria, `profileImage`, `SiteContent`.
- Produces: `<HeroInstrument content={content} />` com a estrutura DOM final da §3.11. O wrapper `<div className="instrument-stage" data-stage="" data-bleed="">` é estático nesta etapa (a E2b o troca por `<InstrumentStage>`). Os atributos `data-ambient-loop`, `data-phase-glow`, `data-halo`, `data-connect` já ficam no markup e são inertes até a E2b.

- [ ] **Step 1: `hero-instrument.tsx`**

```tsx
import Image from "next/image";
import type { CSSProperties } from "react";

import profileImage from "@/assets/images/profile/diogo-gulhak.webp";
import {
  GEOMETRY,
  PHASES,
  PILLARS,
  arcPath,
  buildTicks,
  closurePath,
  polar,
  toPercent,
} from "@/components/hero/instrument-geometry";
import type { SiteContent } from "@/i18n";

const { viewBox: V, center: C, radius: R } = GEOMETRY;
const VIEW = `0 0 ${V} ${V}`;
const vars = (value: Record<string, string | number>) => value as CSSProperties;

type HeroInstrumentProps = { content: SiteContent };

export function HeroInstrument({ content }: HeroInstrumentProps) {
  const copy = content.hero.instrument;

  return (
    <figure className="hero-instrument" aria-labelledby="instrument-caption">
      <div className="instrument-stage" data-stage="" data-bleed="">
        {/* The square is the positioning context for floating pillar labels (md+); on mobile the
            pillar list flows below the dial inside it as chips. */}
        <div className="instrument-square">
          <div className="instrument-body">
            <div className="instrument-layer instrument-dots" aria-hidden="true" />

            <div className="instrument-rotor">
              <div className="instrument-layer" data-layer="graduation" data-ambient-loop="">
                <svg viewBox={VIEW} aria-hidden="true">
                  {buildTicks().map((tick, i) => {
                    const outer = polar(tick.angle, R.gradOuter);
                    const inner = polar(tick.angle, tick.major ? R.gradMajorInner : R.gradMinorInner);
                    return (
                      <line
                        key={tick.angle}
                        x1={outer.x}
                        y1={outer.y}
                        x2={inner.x}
                        y2={inner.y}
                        data-major={tick.major ? "" : undefined}
                        data-fine={tick.fine ? "" : undefined}
                        style={vars({ "--i": i })}
                      />
                    );
                  })}
                </svg>
              </div>

              <div className="instrument-layer" data-layer="phases">
                <svg viewBox={VIEW} aria-hidden="true">
                  {PHASES.map((phase, i) => (
                    <path
                      key={phase.id}
                      d={arcPath(R.phase, phase.startDeg, phase.endDeg)}
                      pathLength={1}
                      data-phase={phase.id}
                      style={vars({ "--phase-index": i })}
                    />
                  ))}
                  {PHASES.map((phase, i) => (
                    <path
                      key={`glow-${phase.id}`}
                      d={arcPath(R.phase, phase.startDeg, phase.endDeg)}
                      data-phase-glow={phase.id}
                      data-ambient-loop=""
                      style={vars({ "--phase-index": i })}
                    />
                  ))}
                  <path d={closurePath()} pathLength={1} data-closure="" />
                </svg>
              </div>

              <div className="instrument-layer" data-layer="playhead" data-ambient-loop="">
                <svg viewBox={VIEW} aria-hidden="true">
                  <circle cx={C} cy={C - R.phase} r={4.5} />
                </svg>
              </div>
            </div>

            <div className="instrument-layer" data-layer="pillars">
              <svg viewBox={VIEW} aria-hidden="true">
                {PILLARS.map((pillar, i) => {
                  const node = polar(pillar.angleDeg, R.pillar);
                  const edge = polar(pillar.angleDeg, R.photo + 2);
                  return (
                    <g key={pillar.id} data-node={pillar.id} style={vars({ "--pillar-index": i, "--node-accent": `var(--pillar-${pillar.id})` })}>
                      <line x1={node.x} y1={node.y} x2={edge.x} y2={edge.y} pathLength={1} data-connect="" />
                      <circle cx={node.x} cy={node.y} r={11} data-halo="" data-ambient-loop="" />
                      <circle cx={node.x} cy={node.y} r={4} data-dot="" />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="instrument-photo">
              <Image
                src={profileImage}
                alt={content.hero.profilePhotoAlt}
                preload
                sizes="(min-width: 1024px) 19rem, (min-width: 768px) 12.5rem, 47vw"
                className="size-full object-cover object-[82%_center]"
              />
            </div>

            <ol className="instrument-phase-labels" aria-hidden="true">
              {PHASES.map((phase, i) => {
                const pos = toPercent(polar(phase.midDeg, R.phaseLabel));
                return (
                  <li
                    key={phase.id}
                    data-phase-label={phase.id}
                    data-ambient-loop=""
                    lang={phase.id === "build" || phase.id === "release" ? "en" : undefined}
                    style={vars({ left: `${pos.x}%`, top: `${pos.y}%`, "--phase-index": i })}
                  >
                    {copy.phases[phase.id]}
                  </li>
                );
              })}
            </ol>
          </div>

          <ul className="instrument-pillars">
            {PILLARS.map((pillar, i) => {
              const pos = toPercent(polar(pillar.angleDeg, R.pillar));
              return (
                <li
                  key={pillar.id}
                  data-pillar={pillar.id}
                  style={vars({ "--x": `${pos.x}%`, "--y": `${pos.y}%`, "--pillar-index": i, "--node-accent": `var(--pillar-${pillar.id})` })}
                >
                  <a href={pillar.target}>
                    <span>{copy.pillars[pillar.id].label}</span>
                    <span className="sr-only"> — {copy.pillars[pillar.id].destination}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <figcaption id="instrument-caption" className="sr-only">
        {copy.caption}
      </figcaption>
    </figure>
  );
}
```

- [ ] **Step 2: `src/styles/instrument.css` — parte estrutural (E2a)**

```css
/* =========================================================
 * Hero instrument — STRUCTURE (E2a).
 * Everything here is the final, static state: it is what no-JS and reduced motion see.
 * Motion lives in the second half of this file (added in E2b).
 * ========================================================= */

/* ---------- Layout ---------- */
.hero-instrument {
  margin: 0 auto;
  width: min(84vw, 22rem);
}
@media (min-width: 768px) {
  .hero-instrument { width: 22rem; }
}
@media (min-width: 1024px) {
  /* Intentional bleed (data-bleed on the stage): up to ~2rem past the container. */
  .hero-instrument { width: 34rem; margin-right: -2rem; }
}
@media (max-height: 500px) and (orientation: landscape) {
  .hero-instrument { width: min(60vh, 18rem); }
}

.instrument-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  --phase-rest: color-mix(in oklab, var(--muted-foreground) 35%, transparent);
}
.instrument-square {
  position: relative;
  width: 100%;
}
.instrument-body {
  position: relative;
  width: 100%;
  aspect-ratio: 1; /* reserved in SSR: no layout shift */
}
.instrument-rotor,
.instrument-layer {
  position: absolute;
  inset: 0;
}
.instrument-layer svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* ---------- Static state ---------- */
.instrument-dots {
  inset: 6%;
  border-radius: 50%;
  background-image: radial-gradient(circle, color-mix(in oklab, var(--foreground) 22%, transparent) 1px, transparent 1.5px);
  background-size: 24px 24px;
  mask-image: radial-gradient(circle, black 45%, transparent 72%);
}
[data-layer="graduation"] line {
  stroke: color-mix(in oklab, var(--muted-foreground) 45%, transparent);
  stroke-width: 1;
}
[data-layer="graduation"] line[data-major] {
  stroke: var(--foreground);
  stroke-width: 1.5;
}
@media (max-width: 1023px) {
  [data-layer="graduation"] line[data-fine] { display: none; }
}

[data-phase] {
  fill: none;
  stroke: var(--phase-rest);
  stroke-width: 2;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}
[data-phase-glow] {
  fill: none;
  stroke: var(--accent);
  stroke-width: 2.5;
  opacity: 0;
}
[data-phase-glow="evolve"] { opacity: 1; } /* parked on "evolução" */
[data-closure] {
  fill: none;
  stroke: var(--foreground);
  stroke-width: 1.25;
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}

[data-layer="playhead"] { rotate: 315deg; } /* parked on "evolução" */
[data-layer="playhead"] circle { fill: var(--accent); }

[data-node] [data-dot] { fill: color-mix(in oklab, var(--muted-foreground) 70%, transparent); }
[data-node] [data-halo] { fill: color-mix(in oklab, var(--node-accent) 20%, transparent); opacity: 0; }
[data-node] [data-connect] {
  stroke: var(--node-accent);
  stroke-width: 1;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}

.instrument-photo {
  position: absolute;
  inset: 24.545%; /* (center − radius.photo) / viewBox = (220 − 112) / 440. Recompute if G2 changes the radius. */
  overflow: hidden;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px var(--border);
}

.instrument-phase-labels {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.instrument-phase-labels li {
  position: absolute;
  translate: -50% -50%;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted-foreground);
  white-space: nowrap;
}
.instrument-phase-labels li[data-phase-label="evolve"] { color: var(--foreground); }

/* Pillars: floating labels (md+), chips row (base). One DOM, one a11y representation.
   Interactive labels never disappear: they reflow as chips instead. */
.instrument-pillars {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}
.instrument-pillars a {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 0 0.9rem;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--foreground);
  background: color-mix(in oklab, var(--background) 80%, transparent);
}
.instrument-pillars a::before {
  content: "";
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background: var(--node-accent);
}
.instrument-pillars a:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
@media (min-width: 768px) {
  .instrument-pillars {
    position: absolute;
    inset: 0;
    display: block;
    margin: 0;
    pointer-events: none;
  }
  .instrument-pillars li {
    position: absolute;
    left: var(--x);
    top: var(--y);
    translate: 12px -50%;
    pointer-events: auto;
  }
  .instrument-pillars a {
    border-color: transparent;
    background: transparent;
    padding: 0 0.5rem;
  }
  .instrument-pillars a::before { display: none; }
}

/* ---------- Forced colors ---------- */
@media (forced-colors: active) {
  :is([data-phase], [data-phase-glow], [data-closure], [data-connect], [data-layer="graduation"] line) { stroke: CanvasText; }
  :is([data-dot], [data-layer="playhead"] circle) { fill: Highlight; }
  .instrument-dots { display: none; }
}
```

- [ ] **Step 3:** em `globals.css`, após `@import "../styles/motion.css";`:
```css
@import "../styles/instrument.css";
```

### Task 2.4: Recompor a seção Hero

**Files:** Modify `src/components/sections/hero-section.tsx`, `next.config.ts`; Delete `src/assets/images/profile/diogo-gulhak.png` (se não referenciado)

- [ ] **Step 1: Substituir a coluna da foto pelo instrumento** — em `hero-section.tsx`:
  - Remover os imports `Image` e `profileImage`; adicionar `import { HeroInstrument } from "@/components/hero/hero-instrument";`.
  - Grid: `lg:grid-cols-[1.15fr_0.85fr]` → `md:grid-cols-[1fr_0.85fr] lg:grid-cols-[1.1fr_0.9fr]`.
  - Substituir todo o `<div>` da segunda coluna (glow, card, `<Image>`, nome e localização sob a foto) por `<HeroInstrument content={content} />`. O nome já está no topo da coluna de texto; a localização segue na ficha de "Sobre".

- [ ] **Step 2: Contenção da sangria** — na `SectionWrapper` do Hero, acrescentar `overflow-x-clip` ao `className` (a sangria fica contida na seção do Hero, nunca na raiz).

- [ ] **Step 3: `next.config.ts`**
```ts
const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
};
```

- [ ] **Step 4: PNG não usado** — `grep -rn "diogo-gulhak.png" src`; se vazio, `git rm src/assets/images/profile/diogo-gulhak.png`.

### Task 2.5: Âncoras dos pillars

**Files:** Modify `src/components/cards/project-card.tsx`, `src/components/cards/capability-card.tsx`, `src/components/sections/capabilities-section.tsx`, `tests/e2e/anchors.spec.ts`

- [ ] **Step 1: `project-card.tsx`** — `id={project.key === "devbox" ? "devbox" : undefined}` → `id={project.key === "devbox" || project.key === "clawdex" ? project.key : undefined}`.
- [ ] **Step 2: `capability-card.tsx`** — prop opcional `id?: string` repassada ao `<Card id={id} …>`.
- [ ] **Step 3: `capabilities-section.tsx`** — no map dos cards: `id={key === "product" ? "capacidades-product" : undefined}`.
- [ ] **Step 4: `anchors.spec.ts`** — `CONTENT_TARGETS` passa a incluir `"#clawdex"` e `"#capacidades-product"`.

### Task 2.6: E2E estrutural, validação e commit E2a

**Files:** Create `tests/e2e/hero-structure.spec.ts`

- [ ] **Step 1: `hero-structure.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { LOCALES, collectPageErrors, findOverflow, runningSystemAnimations, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  test(`@smoke instrumento ${locale}: figure, caption e pillars reais`, async ({ page, context }) => {
    await setLocale(context, locale);
    await page.goto("/");
    const figure = page.locator("figure.hero-instrument");
    await expect(figure).toHaveAccessibleName(/(Ciclo de trabalho|Work cycle)/);
    const links = figure.locator(".instrument-pillars a");
    await expect(links).toHaveCount(4);
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
  });
}

test("headline e foto visíveis no primeiro paint (sem depender do bundle)", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
  await expect(page.locator(".instrument-photo img")).toBeVisible();
});

test("sem JS: ciclo desenhado e playhead estacionado em evolução", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const offsets = await page.locator("[data-phase]").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).strokeDashoffset)));
  expect(offsets).toEqual([0, 0, 0, 0]);
  await expect(page.locator('[data-layer="playhead"]')).toHaveCSS("rotate", "315deg");
  await context.close();
});

test("estático: nenhuma animação do sistema no Hero", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await runningSystemAnimations(page, "[data-stage]")).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`hero dentro dos limites @ ${width}px (sangria só no desktop)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect((await findOverflow(page)).elements).toEqual([]);
    for (const link of await page.locator(".instrument-pillars a").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
}

test("resize keeps pillars reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const link of await page.locator(".instrument-pillars a").all()) {
    await expect(link).toBeVisible();
  }
});

test("texto ampliado (200%): labels interativos continuam visíveis e sem sobreposição", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const boxes = [];
  for (const link of await page.locator(".instrument-pillars a").all()) {
    await expect(link).toBeVisible();
    boxes.push((await link.boundingBox())!);
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i], b = boxes[j];
      expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).toBe(false);
    }
  }
});

test("teclado alcança os 4 pillars depois dos CTAs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => (document.activeElement?.closest("[data-pillar]") ? "pillar" : document.activeElement?.getAttribute("href") ?? "")));
  }
  expect(order.indexOf("pillar")).toBeGreaterThan(order.lastIndexOf("#contato"));
  expect(order.filter((x) => x === "pillar")).toHaveLength(4);
});

test("@smoke sem erros de runtime com o instrumento", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
```

Nota sobre o teste de ordem de Tab: `#contato` aparece no header (xl) e no CTA do Hero; `lastIndexOf` garante que os pillars vêm depois do último deles.

- [ ] **Step 2: Validação**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check`
Expected: verde (incluindo `anchors`, `axe`, `overflow`).

- [ ] **Step 3: Commit E2a**

```bash
git add src tests next.config.ts
git commit -m "feat(hero): add static production cycle instrument"
```

**Critérios de aceite E2a:** unit de geometria verde; estrutura, caption e pillars-link corretos nos dois locales; estado estático idêntico sem JS e com reduced; nenhuma animação do sistema no Hero; sem overflow 320–1440; pillars ≥ 44px e nunca escondidos (inclusive com texto a 200%); axe sem críticos/sérios.

---

## E2b — Motion & Interaction do Hero

**Objetivo:** Intro, ambiente (graduação, playhead narrativo, ciclo de pillars), toggle `MOTION`, pointer, saída por scroll e handoff — tudo sob a política única de motion.

**Dependências:** E2a commitada.

**Arquivos:** novos — `src/components/hero/instrument-stage.tsx`, `src/components/motion/motion-toggle.tsx`, `tests/e2e/hero-motion.spec.ts`. Alterados — `src/components/hero/hero-instrument.tsx`, `src/styles/instrument.css` (append), `src/i18n/{types.ts,locales/*}`. **Não tocar:** `instrument-geometry.ts` (salvo ajustes de G2 no gate), demais seções.

### Task 2.7: i18n do toggle e `MotionToggle`

**Files:** Modify `src/i18n/{types.ts,locales/pt-BR.ts,locales/en-US.ts}`; Create `src/components/motion/motion-toggle.tsx`

**Interfaces:**
- Produces: `SiteContent["hero"]["instrument"]["motion"]: { name: string; description: string; on: string; off: string }`; `<MotionToggle copy={…} />`.

- [ ] **Step 1: i18n** — em `types.ts`, dentro de `hero.instrument`: `motion: { name: string; description: string; on: string; off: string };`. pt-BR: `motion: { name: "Motion", description: "animação ambiente", on: "ON", off: "OFF" },`. en-US: `motion: { name: "Motion", description: "ambient animation", on: "ON", off: "OFF" },`.

- [ ] **Step 2: `motion-toggle.tsx`**

```tsx
"use client";

import type { SiteContent } from "@/i18n";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

type MotionToggleProps = {
  copy: SiteContent["hero"]["instrument"]["motion"];
};

/**
 * Real control for WCAG 2.2.2. Visible state words come from CSS (html[data-ambient]) so they never flash;
 * the programmatic state is aria-pressed. The accessible name contains the visible label ("Motion").
 */
export function MotionToggle({ copy }: MotionToggleProps) {
  const { ambient, setAmbient } = useMotionPolicy();
  const pressed = ambient === "on";

  return (
    <button
      type="button"
      className="motion-toggle"
      aria-pressed={pressed}
      onClick={() => setAmbient(pressed ? "off" : "on")}
    >
      <span className="motion-toggle__dot" aria-hidden="true" />
      <span>{copy.name}</span>
      <span className="sr-only"> — {copy.description}</span>
      <span className="motion-toggle__state" data-state="on" aria-hidden="true">
        {copy.on}
      </span>
      <span className="motion-toggle__state" data-state="off" aria-hidden="true">
        {copy.off}
      </span>
    </button>
  );
}
```

### Task 2.8: `InstrumentStage` (client)

**Files:** Create `src/components/hero/instrument-stage.tsx`

**Interfaces:**
- Consumes: `useMotionPolicy`, `isInViewport`, `observeOnce`; framer `useScroll`, `useSpring`, `useMotionValue`, `useMotionValueEvent`.
- Produces: `<InstrumentStage>{children}</InstrumentStage>` → `<div class="instrument-stage" data-stage data-bleed>` que escreve `--exit`, `--exit-rotate`, `--px`, `--py`, `data-offscreen` e (mobile) `data-intro="pending|play"`.

- [ ] **Step 1: Implementar**

```tsx
"use client";

import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

import { isInViewport, observeOnce } from "@/lib/motion/in-view";
import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const RESPOND = { stiffness: 170, damping: 26 };
// Must match the @keyframes names of the intro in src/styles/instrument.css.
const INTRO_ANIMATIONS = new Set([
  "instrument-fade",
  "instrument-draw",
  "instrument-settle",
  "instrument-photo-in",
  "instrument-playhead-once",
]);

export function InstrumentStage({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const { reduced } = useMotionPolicy();

  // Exit progress: from the hero section's top reaching the viewport top until it leaves.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const smoothExit = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  const write = (name: string, value: number) => stageRef.current?.style.setProperty(name, value.toFixed(4));
  useMotionValueEvent(scrollYProgress, "change", (v) => write("--exit", v));
  useMotionValueEvent(smoothExit, "change", (v) => write("--exit-rotate", v));

  // Pointer parallax: -1..1 on each axis, spring-smoothed.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, RESPOND);
  const sy = useSpring(py, RESPOND);
  useMotionValueEvent(sx, "change", (v) => write("--px", v));
  useMotionValueEvent(sy, "change", (v) => write("--py", v));

  useEffect(() => {
    const el = stageRef.current;
    if (!el || reduced || !window.matchMedia(FINE_POINTER).matches) return;
    let rect = el.getBoundingClientRect();
    const enter = () => {
      rect = el.getBoundingClientRect();
    };
    const move = (event: PointerEvent) => {
      px.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
      py.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const leave = () => {
      px.set(0);
      py.set(0);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      // Reduced motion turned on (or unmount): zero without spring.
      px.jump(0);
      py.jump(0);
      sx.jump(0);
      sy.jump(0);
    };
  }, [reduced, px, py, sx, sy]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    // Mobile intro plays on entry; desktop/tablet intro already ran from CSS at first paint.
    // data-intro turns --intro-on to 1 (real durations); WAAPI rewinds and holds the intro until entry.
    let stopIntro: (() => void) | undefined;
    let intro: Animation[] = [];
    const fullMotion = document.documentElement.getAttribute("data-motion") === "full";
    if (fullMotion && !window.matchMedia("(min-width: 768px)").matches && !isInViewport(el)) {
      el.dataset.intro = "pending";
      intro = el
        .getAnimations({ subtree: true })
        .filter((a) => a instanceof CSSAnimation && INTRO_ANIMATIONS.has(a.animationName));
      intro.forEach((a) => {
        a.currentTime = 0;
        a.pause();
      });
      stopIntro = observeOnce(el, () => {
        el.dataset.intro = "play";
        intro.forEach((a) => a.play());
      });
    }

    // Ambient pauses off-screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete el.dataset.offscreen;
      else el.dataset.offscreen = "";
    });
    io.observe(el);

    return () => {
      io.disconnect();
      stopIntro?.();
      if (el.dataset.intro === "pending") {
        intro.forEach((a) => a.finish()); // never leave the instrument rewound
        delete el.dataset.intro;
      }
    };
  }, []);

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        sectionRef.current = node?.closest("section") ?? null;
      }}
      className="instrument-stage"
      data-stage=""
      data-bleed=""
    >
      {children}
    </div>
  );
}
```

### Task 2.9: Ligar motion ao instrumento + CSS de motion

**Files:** Modify `src/components/hero/hero-instrument.tsx`, `src/styles/instrument.css`

- [ ] **Step 1: `hero-instrument.tsx`**
  - Imports: `import { InstrumentStage } from "@/components/hero/instrument-stage";` e `import { MotionToggle } from "@/components/motion/motion-toggle";`.
  - Trocar `<div className="instrument-stage" data-stage="" data-bleed="">` … `</div>` (o wrapper externo) por `<InstrumentStage>` … `</InstrumentStage>`.
  - Logo após o fechamento de `.instrument-square`, dentro do stage:
```tsx
        <MotionToggle copy={copy.motion} />

        <svg className="instrument-handoff" viewBox="0 0 2 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 1 0 L 1 100" pathLength={1} />
        </svg>
```

- [ ] **Step 2: Append em `src/styles/instrument.css` — parte de motion (E2b)**

```css
/* =========================================================
 * Hero instrument — MOTION (E2b).
 * Everything below only moves things the structure above already draws in its final state.
 * ========================================================= */

.instrument-stage {
  --exit: 0;
  --exit-rotate: 0;
  --px: 0;
  --py: 0;
  /* 0 ⇒ every intro animation has zero duration/delay ⇒ the final state shows immediately. */
  --intro-on: 0;
}

/* ---------- Scroll exit + parallax (vars written by InstrumentStage) ---------- */
.instrument-body { transform: scale(calc(1 - 0.08 * var(--exit))); }
.instrument-rotor { transform: rotate(calc(24deg * var(--exit-rotate))); }
@media (max-width: 767px) {
  .instrument-rotor { transform: none; }
}
/* Individual transform properties: parallax uses `translate`, ambient uses `rotate`, exit uses `transform`. */
[data-layer="graduation"] { translate: calc(var(--px) * 2px) calc(var(--py) * 2px); }
[data-layer="phases"] { translate: calc(var(--px) * 3px) calc(var(--py) * 3px); }
[data-layer="pillars"] { translate: calc(var(--px) * 5px) calc(var(--py) * 5px); }
.instrument-dots,
[data-layer="graduation"] { opacity: calc(1 - 0.7 * var(--exit)); }
[data-layer="pillars"],
.instrument-phase-labels,
.instrument-pillars { opacity: calc(1 - min(1, var(--exit) / 0.6)); }

/* Handoff connector toward the proof section (desktop only). */
.instrument-handoff { display: none; }
@media (min-width: 1024px) {
  .instrument-handoff {
    display: block;
    position: absolute;
    left: 50%;
    top: 100%;
    width: 2px;
    height: 6rem;
  }
  .instrument-handoff path {
    fill: none;
    stroke: var(--accent);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - clamp(0, (var(--exit) - 0.4) / 0.6, 1));
  }
}
@media (max-height: 500px) and (orientation: landscape) {
  .instrument-handoff { display: none; }
}

/* ---------- Respond: hovering/focusing a pillar pins it (node accent + Connect line to the photo) ---------- */
[data-node] { --pinned: 0; }
[data-stage]:has([data-pillar="web"] a:is(:hover, :focus-visible)) [data-node="web"],
[data-stage]:has([data-pillar="mobile"] a:is(:hover, :focus-visible)) [data-node="mobile"],
[data-stage]:has([data-pillar="product"] a:is(:hover, :focus-visible)) [data-node="product"],
[data-stage]:has([data-pillar="ai"] a:is(:hover, :focus-visible)) [data-node="ai"] {
  --pinned: 1;
}
[data-node] [data-dot] { fill: color-mix(in oklab, var(--node-accent) calc(var(--pinned) * 100%), var(--muted-foreground)); }
[data-node] [data-connect] { stroke-dashoffset: calc(1 - var(--pinned)); }
html[data-motion="full"] [data-node] [data-connect] { transition: stroke-dashoffset var(--motion-base) var(--ease-out); }

/* ---------- Reduced motion: identity even if a stale --exit/--px is still on the stage ---------- */
html[data-motion="reduced"] :is(.instrument-body, .instrument-rotor) { transform: none; }
html[data-motion="reduced"] :is([data-layer="graduation"], [data-layer="phases"], [data-layer="pillars"]) { translate: none; }
html[data-motion="reduced"] :is(.instrument-dots, [data-layer="graduation"], [data-layer="pillars"], .instrument-phase-labels, .instrument-pillars) { opacity: 1; }
html[data-motion="reduced"] .instrument-handoff { display: none; }

/* ---------- Intro (one-shot) ----------
 * Every intro animation is always declared; its duration and delay are scaled by --intro-on.
 * --intro-on = 0 (no JS, reduced motion, mobile before the stage enters) ⇒ zero-length ⇒ final state.
 * Desktop/tablet: --intro-on = 1 at first paint (policy attributes come from the inline bootstrap).
 * Mobile: InstrumentStage sets data-intro="pending" and rewinds/pauses these animations via WAAPI,
 * then plays them on entry. If that JS never runs, nothing is ever hidden.
 */
html[data-js][data-motion="full"] [data-stage] {
  &[data-intro] { --intro-on: 1; }
  @media (min-width: 768px) {
    & { --intro-on: 1; }
  }
}

@keyframes instrument-fade { from { opacity: 0; } }
@keyframes instrument-draw { from { stroke-dashoffset: 1; } }
@keyframes instrument-settle { from { opacity: 0; scale: 0.6; } }
@keyframes instrument-photo-in { from { scale: 0.98; } }
@keyframes instrument-playhead-once { from { rotate: 0deg; } to { rotate: 315deg; } }

.instrument-dots {
  animation: instrument-fade var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 300ms);
}
[data-layer="graduation"] line {
  animation: instrument-fade var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 200ms);
  animation-delay: calc(var(--intro-on) * (100ms + var(--i) * 14ms));
}
[data-phase] {
  animation: instrument-draw var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 420ms);
  animation-delay: calc(var(--intro-on) * (300ms + var(--phase-index) * 200ms));
}
.instrument-phase-labels li {
  animation: instrument-fade var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 300ms);
  animation-delay: calc(var(--intro-on) * (450ms + var(--phase-index) * 200ms));
}
[data-node] [data-dot] {
  transform-box: fill-box;
  transform-origin: center;
  animation: instrument-settle var(--ease-settle) both;
  animation-duration: calc(var(--intro-on) * 400ms);
  animation-delay: calc(var(--intro-on) * (1050ms + var(--pillar-index) * 80ms));
}
.instrument-pillars li {
  animation: instrument-fade var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 300ms);
  animation-delay: calc(var(--intro-on) * (1100ms + var(--pillar-index) * 80ms));
}
[data-closure] {
  animation: instrument-draw var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 300ms);
  animation-delay: calc(var(--intro-on) * 1300ms);
}
.instrument-photo img {
  animation: instrument-photo-in var(--ease-out) both;
  animation-duration: calc(var(--intro-on) * 400ms);
}
@media (max-width: 767px) {
  /* Mobile: the playhead travels the cycle once and parks on "evolução". It is intro, not ambient,
     so it must not be paused by the ambient play-state rules below. */
  [data-layer="playhead"] {
    animation: instrument-playhead-once linear both;
    animation-duration: calc(var(--intro-on) * 4.5s);
    animation-delay: calc(var(--intro-on) * 1.3s);
    animation-play-state: running !important;
  }
}

/* ---------- Ambient (gated by policy + toggle + visibility) ---------- */
@keyframes instrument-orbit { to { rotate: 360deg; } }
@keyframes instrument-playhead { from { rotate: 0deg; } to { rotate: 360deg; } }
@keyframes instrument-phase-active { 0%, 24% { opacity: 1; } 27%, 100% { opacity: 0; } }
@keyframes instrument-label-active { 0%, 24% { color: var(--foreground); } 27%, 100% { color: var(--muted-foreground); } }
@keyframes instrument-halo { 0%, 22% { opacity: 1; } 25%, 100% { opacity: 0; } }

html[data-ambient] [data-layer="graduation"] { animation: instrument-orbit 120s linear infinite; }
@media (min-width: 768px) {
  html[data-ambient] [data-layer="playhead"] { animation: instrument-playhead 12s linear 1.6s infinite both; }
  html[data-ambient] [data-phase-glow] {
    animation: instrument-phase-active 12s linear infinite;
    animation-delay: calc(1.6s + var(--phase-index) * 3s);
  }
  html[data-ambient] [data-phase-label] {
    animation: instrument-label-active 12s linear infinite;
    animation-delay: calc(1.6s + var(--phase-index) * 3s);
  }
  html[data-ambient] [data-node] [data-halo] {
    animation: instrument-halo 16s linear infinite;
    animation-delay: calc(1.6s + var(--pillar-index) * 4s);
  }
}

/* Play state comes last: paused unless the policy says "on" and the stage is visible. Paused = frozen frame. */
html[data-ambient] [data-ambient-loop] { animation-play-state: paused; }
html[data-ambient="on"] [data-stage]:not([data-offscreen]) [data-ambient-loop] { animation-play-state: running; }
/* While a pillar is pinned, the automatic pillar cycle steps aside. */
[data-stage]:has(.instrument-pillars a:is(:hover, :focus-visible)) [data-halo] { animation: none; opacity: 0; }
/* Reduced motion without explicit opt-in: fully static, parked on "evolução". */
html[data-motion="reduced"][data-ambient="off"] [data-ambient-loop] { animation: none; }

/* ---------- Motion toggle ---------- */
.motion-toggle {
  position: relative;
  display: inline-flex;
  min-height: 44px;
  min-width: 44px;
  align-items: center;
  gap: 0.5rem;
  margin: 0.75rem auto 0;
  padding: 0 0.75rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--muted-foreground);
  cursor: pointer;
}
.motion-toggle:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
.motion-toggle__dot {
  inline-size: 7px;
  block-size: 7px;
  border-radius: 50%;
  border: 1px solid currentColor;
}
html[data-ambient="on"] .motion-toggle__dot { background: var(--accent); border-color: var(--accent); }
.motion-toggle__state { inline-size: 3ch; color: var(--foreground); }
.motion-toggle__state[data-state="off"],
html[data-ambient="off"] .motion-toggle__state[data-state="on"] { display: none; }
html[data-ambient="off"] .motion-toggle__state[data-state="off"] { display: inline; }
/* No JS ⇒ no ambient ⇒ nothing to pause. */
html:not([data-ambient]) .motion-toggle { display: none; }
```

### Task 2.10: E2E de motion, validação e commit E2b

**Files:** Create `tests/e2e/hero-motion.spec.ts`

- [ ] **Step 1: `hero-motion.spec.ts`**

```ts
import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, runningSystemAnimations } from "./fixtures";

const ambientPlayState = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.querySelector('[data-layer="graduation"]')!).animationPlayState);

test("toggle: aria-pressed, pausa imediata, persistência após reload", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /^Motion/ });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => ambientPlayState(page)).toBe("running");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(await ambientPlayState(page)).toBe("paused");
  expect(await runningSystemAnimations(page, "[data-ambient-loop]")).toEqual([]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-ambient", "off");
  await expect(page.getByRole("button", { name: /^Motion/ })).toHaveAttribute("aria-pressed", "false");
  expect(await runningSystemAnimations(page, "[data-ambient-loop]")).toEqual([]);
});

test("sem JS: toggle oculto (não há ambiente para pausar)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".motion-toggle")).toBeHidden();
  await context.close();
});

test("primeira visita com reduced motion: sem flash de ambiente", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const samples: string[] = [];
    (window as unknown as { __ambientSamples: string[] }).__ambientSamples = samples;
    const tick = () => {
      const el = document.querySelector('[data-layer="graduation"]');
      if (el) samples.push(getComputedStyle(el).animationName);
      if (samples.length < 30) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { __ambientSamples: string[] }).__ambientSamples.length >= 30);
  const samples = await page.evaluate(() => (window as unknown as { __ambientSamples: string[] }).__ambientSamples);
  expect(samples.every((name) => name === "none")).toBe(true);
});

test("reduced motion: contrato do sistema no Hero (nada roda, identidade, playhead em evolução)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(await runningSystemAnimations(page, "[data-stage]")).toEqual([]);
  await expect(page.locator(".instrument-rotor")).toHaveCSS("transform", "none");
  await expect(page.locator('[data-layer="playhead"]')).toHaveCSS("rotate", "315deg");
});

test("ambiente pausa fora do viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect.poll(() => ambientPlayState(page)).toBe("paused");
});

test("saída por scroll aplica transform no desktop (sem pin: a página rola normalmente)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.locator(".instrument-rotor").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  expect(await page.evaluate(() => window.scrollY)).toBe(500);
  await expect(page.locator("h1")).toHaveCSS("transform", "none");
});

test("mobile: intro fica pendente fora da dobra e toca ao entrar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto("/");
  const stage = page.locator("[data-stage]");
  await expect(stage).toHaveAttribute("data-intro", "pending");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-intro", "play");
  await expect.poll(() => page.locator("[data-phase]").first().evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)), { timeout: 5000 }).toBe(0);
});

test("teclado alcança o toggle depois dos pillars", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => (document.activeElement?.closest("[data-pillar]") ? "pillar" : document.activeElement?.classList.contains("motion-toggle") ? "toggle" : "")));
  }
  expect(order.indexOf("toggle")).toBeGreaterThan(order.lastIndexOf("pillar"));
});

test("@smoke sem erros de runtime com pointer e scroll", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.mouse.move(1100, 400);
  await page.mouse.move(1150, 450);
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: Atualizar o teste estático da E2a** — em `hero-structure.spec.ts`, o teste "estático: nenhuma animação do sistema no Hero" passa a emular `reducedMotion: "reduce"` antes do `goto` (com motion ligado, o ambiente agora roda por design).

- [ ] **Step 3: Validação**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check`
Expected: verde.

- [ ] **Step 4: Commit E2b**

```bash
git add src tests
git commit -m "feat(hero): add instrument motion, ambient control and scroll exit"
```

**Critérios de aceite E2b:** toggle real (aria-pressed, pausa imediata, persistência, oculto sem JS, sem flash); contrato reduced do Hero verde; saída por scroll sem pin; intro mobile por entrada; nenhum erro de runtime.

---

## GATE HERO

**Objetivo:** Validação completa do Hero antes de propagar a linguagem. **Nada da E3 começa sem aprovação explícita.**

### Task 2.11: Medir, capturar, checklist e parar

- [ ] **Step 1: Medições (Protocolo de medição)**

```bash
pnpm build
pnpm start --port 3100   # background
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e2/static-bundle.json
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e2/page-weight.json
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e2/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e2/raw docs/superpowers/baselines/e2/summary.json
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e2
BASELINE_STAGE=e2 pnpm test:baseline
```
Expected: sem "VIOLADO"; sem aviso de ambiente.

- [ ] **Step 2: Capturas do Hero** — acrescentar a `baseline-capture.spec.ts`:

```ts
const HERO_SHOTS = [
  { name: "desktop-light", width: 1440, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "desktop-dark", width: 1440, scheme: "dark", locale: "pt-BR", reduced: false },
  { name: "tablet", width: 768, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "mobile-pt", width: 390, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "mobile-en", width: 390, scheme: "dark", locale: "en-US", reduced: false },
  { name: "reduced", width: 1440, scheme: "light", locale: "pt-BR", reduced: true },
] as const;

for (const shot of HERO_SHOTS) {
  test(`@baseline hero ${shot.name}`, async ({ page, context }) => {
    await setLocale(context, shot.locale);
    await page.setViewportSize({ width: shot.width, height: 900 });
    await page.emulateMedia({ colorScheme: shot.scheme, reducedMotion: shot.reduced ? "reduce" : "no-preference" });
    await page.goto("/");
    await page.waitForTimeout(2000); // intro finished; capture only, not an assertion
    await page.locator("#inicio").screenshot({
      path: `docs/superpowers/baselines/${process.env.BASELINE_STAGE ?? "e2"}/hero/${shot.name}.jpg`,
      type: "jpeg",
      quality: 80,
    });
  });
}

test("@baseline hero video", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: "docs/superpowers/baselines/e2/video" } });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForTimeout(14_000); // one full ambient cycle; capture only, not an assertion
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1500);
  await context.close();
});
```

Run: `BASELINE_STAGE=e2 pnpm test:baseline`.

- [ ] **Step 3: Checklist manual** — `docs/superpowers/baselines/e2/hero-gate.md`, cada item ✅/❌ + observação:
  - composição desktop / tablet / mobile;
  - foto (recorte, `object-position`, nitidez);
  - dial legível como ciclo `ideia → build → release → evolução`; seta de fechamento compreensível;
  - pillars não parecem fases;
  - ambiente imperceptível em < 3s de olhar; nada lembra spinner, radar ou HUD;
  - playhead lido como narrativo (não como status);
  - light / dark; pt-BR / en-US;
  - reduced motion (sistema), inclusive trocado com a página aberta;
  - toggle por mouse e teclado; NVDA anuncia "Motion — animação ambiente, botão de alternância, pressionado/não pressionado";
  - sem JS; alto contraste do Windows; zoom 200%;
  - performance (tabela do compare);
  - G3: limitações do framer-motion encontradas (ou "nenhuma").

- [ ] **Step 4: PARAR.** Apresentar ao usuário: capturas, vídeo, `hero-gate.md`, tabela do compare.
  - **Reprovado:** ajustes apenas em `instrument-geometry.ts` (+ `inset` da foto) e `instrument.css`; cada rodada vira commit `fix(hero): <ajuste>`; repetir Task 2.10 Step 3 e esta task.
  - **Aprovado:** commitar as evidências e só então iniciar a E3.

- [ ] **Step 5: Commit das evidências (após aprovação)**

```bash
git add docs/superpowers/baselines/e2 tests/e2e/baseline-capture.spec.ts
git commit -m "docs: record hero gate evidence and measurements"
```

**Performance gate (Hero):** JS ≤ E0 + 5 KB gz; LCP ≤ 2.0s (foto em `preload`, headline visível no primeiro paint); CLS ≤ 0.05 (`aspect-ratio: 1` reservado); main thread ≤ E0 × 1.1.
**Critério de passagem:** E2a e E2b commitadas, checklist completo, compare sem violação, **aprovação explícita do usuário (G2)**.

---

## E3 — Provas, mapa temporal, header

**Objetivo:** Trilho de provas que recebe o handoff; mapa temporal real (trilhas por sobreposição); indicador de seção ativa com `aria-current`. Períodos passam a ser derivados de dados.

**Dependências:** gate do Hero aprovado. **G5 antes de começar:** perguntar ao usuário se a trilha de formação entra (padrão: não). Este plano implementa o padrão.

**Arquivos:** novos — `src/data/career.ts`, `src/lib/pack-lanes.ts`, `src/lib/format-period.ts`, `src/components/diagrams/career-map.tsx`, `src/styles/sections.css`, `tests/unit/{pack-lanes,format-period}.test.ts`, `tests/e2e/{career-map,header}.spec.ts`. Alterados — `src/i18n/{types.ts,locales/*}`, `src/components/sections/{experience-section,proof-section}.tsx`, `src/components/cards/experience-card.tsx`, `src/components/layout/site-header.tsx`, `src/app/globals.css`. Removido — `src/components/cards/metric-card.tsx`. **Não tocar:** Hero, capacidades, projetos.

### Task 3.1: Dados de carreira, `packLanes`, `formatPeriod` (TDD com prova de equivalência)

**Files:** Create `src/data/career.ts`, `src/lib/pack-lanes.ts`, `src/lib/format-period.ts`, `tests/unit/pack-lanes.test.ts`, `tests/unit/format-period.test.ts`

**Interfaces:**
- Produces:
  - `type YearMonth = \`${number}-${"01"|"02"|"03"|"04"|"05"|"06"|"07"|"08"|"09"|"10"|"11"|"12"}\``
  - `type CareerId = "gocoffee" | "marcondes" | "atlas" | "slingui" | "uniguacu"`
  - `CAREER: ReadonlyArray<{ id: CareerId; kind: "engineering" | "operations"; start: YearMonth; end: YearMonth | null; target: string }>`
  - `monthIndex(ym: YearMonth): number`; `currentYearMonth(date: Date): YearMonth`
  - `packLanes<T extends { start: YearMonth; end: YearMonth | null }>(items: readonly T[], now: YearMonth): { lanes: Array<T & { lane: number }>; laneCount: number }`
  - `formatPeriod(start: YearMonth, end: YearMonth | null, months: readonly string[], present: string): string`

- [ ] **Step 1: Testes que falham**

`tests/unit/pack-lanes.test.ts`:
```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { CAREER } from "../../src/data/career.ts";
import { packLanes } from "../../src/lib/pack-lanes.ts";

test("intervalos que coexistem ficam em trilhas diferentes", () => {
  const { lanes, laneCount } = packLanes(CAREER, "2026-10");
  const lane = Object.fromEntries(lanes.map((item) => [item.id, item.lane]));
  assert.equal(laneCount, 2);
  assert.notEqual(lane.atlas, lane.slingui);
  assert.notEqual(lane.gocoffee, lane.atlas); // Go Coffee termina em dez/2024, Atlas começa em nov/2024
  assert.notEqual(lane.gocoffee, lane.marcondes);
  assert.notEqual(lane.atlas, lane.uniguacu); // mai/2026 compartilhado: meses inclusivos
});

test("meses são inclusivos e intervalo aberto vai até now", () => {
  const items = [
    { id: "a", start: "2024-01", end: "2024-05" },
    { id: "b", start: "2024-05", end: null },
    { id: "c", start: "2024-06", end: "2024-07" },
  ] as const;
  const { lanes } = packLanes(items, "2024-12");
  const lane = Object.fromEntries(lanes.map((i) => [i.id, i.lane]));
  assert.notEqual(lane.a, lane.b);
  assert.equal(lane.c, lane.a);
});

test("saída é determinística e preserva a ordem de entrada", () => {
  const first = packLanes(CAREER, "2026-10");
  const second = packLanes(CAREER, "2026-10");
  assert.deepEqual(first, second);
  assert.deepEqual(first.lanes.map((i) => i.id), CAREER.map((i) => i.id));
});
```

`tests/unit/format-period.test.ts`:
```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { CAREER } from "../../src/data/career.ts";
import { formatPeriod } from "../../src/lib/format-period.ts";
import { enUS } from "../../src/i18n/locales/en-US.ts";
import { ptBR } from "../../src/i18n/locales/pt-BR.ts";

// Migration proof: these are the strings currently shown on the site. They must be reproduced exactly.
const CURRENT = {
  "pt-BR": {
    uniguacu: "mai. 2026 – atual",
    atlas: "nov. 2024 – mai. 2026",
    slingui: "jan. 2025 – mar. 2026",
    marcondes: "fev. – ago. 2024",
    gocoffee: "nov. 2022 – dez. 2024",
  },
  "en-US": {
    uniguacu: "May 2026 – present",
    atlas: "Nov 2024 – May 2026",
    slingui: "Jan 2025 – Mar 2026",
    marcondes: "Feb – Aug 2024",
    gocoffee: "Nov 2022 – Dec 2024",
  },
} as const;

for (const [locale, content] of [["pt-BR", ptBR], ["en-US", enUS]] as const) {
  test(`${locale}: períodos derivados = strings atuais`, () => {
    for (const item of CAREER) {
      assert.equal(formatPeriod(item.start, item.end, content.time.months, content.time.present), CURRENT[locale][item.id]);
    }
  });
}
```

**Ordem de equivalência (obrigatória):** antes de criar `content.time`, rodar uma versão temporária deste teste que compara `formatPeriod(...)` com os valores **lidos do i18n atual** (`ptBR.experience.current.period`, `ptBR.experience.atlas.period`, `ptBR.experience.slingui.period`, `ptBR.experience.earlier.items.marcondes.period`, `…gocoffee.period`, idem en-US), passando os meses literais. Só depois de verde, as strings `period` saem do i18n (Step 4) e o teste fica com a tabela `CURRENT` acima.

- [ ] **Step 2:** `pnpm test:unit` → FAIL.

- [ ] **Step 3: Implementar**

`src/data/career.ts`:
```ts
export type YearMonth = `${number}-${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12"}`;
export type CareerId = "gocoffee" | "marcondes" | "atlas" | "slingui" | "uniguacu";

// Real periods (site-canonical-facts). Order = card order (most recent first is NOT required here).
export const CAREER = [
  { id: "gocoffee", kind: "operations", start: "2022-11", end: "2024-12", target: "#gocoffee" },
  { id: "marcondes", kind: "operations", start: "2024-02", end: "2024-08", target: "#marcondes" },
  { id: "atlas", kind: "engineering", start: "2024-11", end: "2026-05", target: "#atlas" },
  { id: "slingui", kind: "engineering", start: "2025-01", end: "2026-03", target: "#slingui" },
  { id: "uniguacu", kind: "engineering", start: "2026-05", end: null, target: "#uniguacu" },
] as const satisfies ReadonlyArray<{
  id: CareerId;
  kind: "engineering" | "operations";
  start: YearMonth;
  end: YearMonth | null;
  target: string;
}>;

export function monthIndex(ym: YearMonth) {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
}

export function currentYearMonth(date: Date): YearMonth {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}` as YearMonth;
}
```

`src/lib/pack-lanes.ts`:
```ts
import type { YearMonth } from "../data/career";

const index = (ym: YearMonth) => {
  const [year, month] = ym.split("-").map(Number);
  return year * 12 + (month - 1);
};

/** Greedy interval packing by start date. Months are inclusive: sharing a month means overlap. */
export function packLanes<T extends { start: YearMonth; end: YearMonth | null }>(items: readonly T[], now: YearMonth) {
  const laneEnds: number[] = [];
  const assigned = new Map<T, number>();
  const byStart = [...items].sort((a, b) => index(a.start) - index(b.start));

  for (const item of byStart) {
    const start = index(item.start);
    const end = index(item.end ?? now);
    let lane = laneEnds.findIndex((laneEnd) => laneEnd < start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = end;
    assigned.set(item, lane);
  }

  return {
    lanes: items.map((item) => ({ ...item, lane: assigned.get(item)! })),
    laneCount: laneEnds.length,
  };
}
```

Nota: `pack-lanes.ts` importa **apenas tipo** de `career.ts` (apagado no type stripping) e duplica a conversão de mês de propósito para não ter import de runtime entre módulos testados pelo Node.

`src/lib/format-period.ts`:
```ts
import type { YearMonth } from "../data/career";

const split = (ym: YearMonth) => {
  const [year, month] = ym.split("-").map(Number);
  return { year, month };
};

/** "mai. 2026 – atual" · "fev. – ago. 2024" (same year) · "nov. 2024 – mai. 2026". */
export function formatPeriod(start: YearMonth, end: YearMonth | null, months: readonly string[], present: string) {
  const s = split(start);
  if (!end) return `${months[s.month - 1]} ${s.year} – ${present}`;
  const e = split(end);
  if (s.year === e.year) return `${months[s.month - 1]} – ${months[e.month - 1]} ${e.year}`;
  return `${months[s.month - 1]} ${s.year} – ${months[e.month - 1]} ${e.year}`;
}
```

- [ ] **Step 4: i18n** — `types.ts`: adicionar no topo de `SiteContent`
```ts
  time: { months: string[]; present: string };
```
e **remover** `period: string;` de `ExperienceCopy`, `EarlierExperienceCopy` e do bloco `atlas`. pt-BR:
```ts
  time: {
    months: ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."],
    present: "atual",
  },
```
en-US:
```ts
  time: {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    present: "present",
  },
```
Remover as linhas `period:` de `experience.current`, `atlas`, `slingui`, `earlier.items.marcondes`, `earlier.items.gocoffee` nos dois locales. **Não** remover `community.items.*.period` (fora do escopo).

- [ ] **Step 5:** `pnpm test:unit` → PASS.

### Task 3.2: Cards usam períodos derivados + ids

**Files:** Modify `src/components/cards/experience-card.tsx`, `src/components/sections/experience-section.tsx`

**Interfaces:**
- Consumes: `CAREER`, `formatPeriod`, `content.time`.
- Produces: `ExperienceCard`, `AtlasCaseCard` com prop `period: string`; `EarlierExperienceCard` com `items: Array<EarlierExperienceCopy & { id: string; period: string }>`.

- [ ] **Step 1: `experience-card.tsx`**
  - `ExperienceCardProps` e `AtlasCaseCardProps`: adicionar `period: string;` e trocar `experience.period` / `atlas.period` por `period` no `meta`.
  - `EarlierExperienceCardProps.items`: `Array<EarlierExperienceCopy & { id: string; period: string }>`; `<li key={item.company} id={item.id} …>`; `{item.period}` continua.

- [ ] **Step 2: `experience-section.tsx`**

```tsx
import { CAREER, type CareerId } from "@/data/career";
import { formatPeriod } from "@/lib/format-period";
// …
  const periodOf = (id: CareerId) => {
    const item = CAREER.find((entry) => entry.id === id)!;
    return formatPeriod(item.start, item.end, content.time.months, content.time.present);
  };
```
Passar `period={periodOf("uniguacu")}`, `period={periodOf("atlas")}`, `period={periodOf("slingui")}`; e para o card anterior:
```tsx
                items={[
                  { ...experience.earlier.items.marcondes, id: "marcondes", period: periodOf("marcondes") },
                  { ...experience.earlier.items.gocoffee, id: "gocoffee", period: periodOf("gocoffee") },
                ]}
```

- [ ] **Step 3:** `npx tsc --noEmit` → exit 0.

### Task 3.3: Mapa temporal

**Files:** Create `src/components/diagrams/career-map.tsx`, `src/styles/sections.css`; Modify `src/app/globals.css`, `src/components/sections/experience-section.tsx`, `src/i18n/{types.ts,locales/*}`

**Interfaces:**
- Produces: `<CareerMap content now />`; i18n `experience.map: { caption: string; legendEngineering: string; legendOperations: string; current: string }`.

- [ ] **Step 1: i18n** — `types.ts` em `experience`: `map: { caption: string; legendEngineering: string; legendOperations: string; current: string };`. pt-BR:
```ts
    map: {
      caption: "Mapa temporal da trajetória: períodos reais, com experiências que coexistiram em trilhas paralelas.",
      legendEngineering: "Engenharia",
      legendOperations: "Operação e marketing",
      current: "atual",
    },
```
en-US:
```ts
    map: {
      caption: "Career timeline: real periods, with overlapping roles shown in parallel lanes.",
      legendEngineering: "Engineering",
      legendOperations: "Operations and marketing",
      current: "current",
    },
```

- [ ] **Step 2: `career-map.tsx`**

```tsx
import type { CSSProperties } from "react";

import { CAREER, monthIndex, type YearMonth } from "@/data/career";
import type { SiteContent } from "@/i18n";
import { formatPeriod } from "@/lib/format-period";
import { packLanes } from "@/lib/pack-lanes";

type CareerMapProps = { content: SiteContent; now: YearMonth };

const NAMES = (content: SiteContent) => ({
  gocoffee: content.experience.earlier.items.gocoffee.company,
  marcondes: content.experience.earlier.items.marcondes.company,
  atlas: content.experience.atlas.company,
  slingui: content.experience.slingui.company,
  uniguacu: content.experience.current.company,
});

export function CareerMap({ content, now }: CareerMapProps) {
  const { lanes, laneCount } = packLanes(CAREER, now);
  const axisStart = monthIndex("2022-01");
  const axisEnd = monthIndex(now) + 1;
  const span = axisEnd - axisStart;
  const names = NAMES(content);
  const firstYear = 2022;
  const lastYear = Number(now.slice(0, 4));
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const order = [...lanes].sort((a, b) => monthIndex(a.start) - monthIndex(b.start)).map((i) => i.id);

  return (
    <figure className="career-map" data-reveal="" style={{ "--lanes": laneCount } as CSSProperties}>
      <div className="career-map__plot">
        <ol className="career-map__years" aria-hidden="true">
          {years.map((year) => (
            <li key={year} style={{ "--at": (monthIndex(`${year}-01` as YearMonth) - axisStart) / span } as CSSProperties}>
              {year}
            </li>
          ))}
        </ol>
        <ul className="career-map__bars">
          {lanes.map((item) => {
            const start = (monthIndex(item.start) - axisStart) / span;
            const length = (monthIndex(item.end ?? now) + 1 - monthIndex(item.start)) / span;
            const period = formatPeriod(item.start, item.end, content.time.months, content.time.present);
            return (
              <li
                key={item.id}
                data-kind={item.kind}
                data-current={item.end === null ? "" : undefined}
                style={{ "--start": start, "--len": length, "--lane": item.lane, "--i": order.indexOf(item.id) } as CSSProperties}
              >
                <a href={item.target}>
                  <span className="career-map__name">{names[item.id]}</span>
                  <span className="career-map__period">{period}</span>
                  {item.end === null ? <span className="career-map__current">{content.experience.map.current}</span> : null}
                </a>
              </li>
            );
          })}
        </ul>
        <span className="career-map__playhead" aria-hidden="true" />
      </div>
      <figcaption className="career-map__legend">
        <span className="sr-only">{content.experience.map.caption}</span>
        <span data-kind="engineering" aria-hidden="true">{content.experience.map.legendEngineering}</span>
        <span data-kind="operations" aria-hidden="true">{content.experience.map.legendOperations}</span>
      </figcaption>
    </figure>
  );
}
```

- [ ] **Step 3: `src/styles/sections.css`** (criar; importar em `globals.css` após `instrument.css`)

```css
/* ---------- Career map ---------- */
.career-map { margin: 0; }
.career-map__plot {
  --row: 3.25rem;
  position: relative;
  height: calc(var(--lanes) * var(--row) + 1.75rem);
  border-top: 1px solid var(--border);
}
.career-map__years { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; }
.career-map__years li {
  position: absolute;
  left: calc(var(--at) * 100%);
  bottom: 0;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted-foreground);
  border-left: 1px solid var(--border);
  padding-left: 0.35rem;
  height: 100%;
  display: flex;
  align-items: flex-end;
}
.career-map__bars { position: absolute; inset: 0 0 1.75rem; margin: 0; padding: 0; list-style: none; }
.career-map__bars li {
  position: absolute;
  left: calc(var(--start) * 100%);
  width: calc(var(--len) * 100%);
  top: calc(var(--lane) * var(--row) + 0.5rem);
  height: calc(var(--row) - 0.75rem);
  transform-origin: left center;
}
.career-map__bars a {
  display: flex;
  height: 100%;
  min-height: 44px;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  border-radius: 0.6rem;
  border: 1px solid var(--foreground);
  padding: 0 0.6rem;
  font-size: 0.8rem;
  line-height: 1.2;
  color: var(--foreground);
}
.career-map__bars li[data-kind="operations"] a { border-style: dashed; border-color: var(--muted-foreground); }
.career-map__bars li[data-current] a { border-color: var(--accent); box-shadow: inset 3px 0 0 var(--accent); }
.career-map__bars a:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.career-map__name { font-weight: 600; white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.career-map__period,
.career-map__current { font-family: var(--font-mono); font-size: 11px; color: var(--muted-foreground); white-space: nowrap; }
.career-map__current { color: var(--accent); text-transform: uppercase; letter-spacing: 0.16em; }
.career-map__legend { display: flex; gap: 1.25rem; margin-top: 0.75rem; font-family: var(--font-mono); font-size: 11px; color: var(--muted-foreground); }
.career-map__legend [data-kind]::before { content: ""; display: inline-block; inline-size: 1.25rem; block-size: 0; margin-right: 0.4rem; vertical-align: middle; border-top: 1.5px solid var(--foreground); }
.career-map__legend [data-kind="operations"]::before { border-top-style: dashed; border-color: var(--muted-foreground); }
.career-map__playhead { display: none; }

/* Mobile: vertical axis, lanes as narrow columns. Same DOM. */
@media (max-width: 767px) {
  .career-map__plot {
    --col: 9.5rem;
    height: 26rem;
    border-top: 0;
    border-left: 1px solid var(--border);
    padding-left: 2.75rem;
  }
  .career-map__years li { left: 0; top: calc(var(--at) * 100%); bottom: auto; height: auto; border-left: 0; border-top: 1px solid var(--border); width: 100%; padding: 0.15rem 0 0; }
  .career-map__bars { inset: 0 0 0 2.75rem; }
  .career-map__bars li {
    left: calc(var(--lane) * var(--col));
    width: calc(var(--col) - 0.5rem);
    top: calc(var(--start) * 100%);
    height: max(44px, calc(var(--len) * 100%));
    transform-origin: center top;
  }
}

/* Motion (L2): bars grow from their start, in start-date order; one temporal sweep. */
html[data-js][data-motion="full"] .career-map[data-reveal="pending"] .career-map__bars li { scale: 0 1; }
@media (max-width: 767px) {
  html[data-js][data-motion="full"] .career-map[data-reveal="pending"] .career-map__bars li { scale: 1 0; }
}
html[data-js][data-motion="full"] .career-map[data-reveal="in"] .career-map__bars li {
  transition: scale var(--motion-draw) var(--ease-out);
  transition-delay: calc(var(--i) * 120ms);
}
@keyframes career-sweep { from { left: 0; opacity: 1; } to { left: 100%; opacity: 0; } }
@media (min-width: 768px) {
  html[data-js][data-motion="full"] .career-map[data-reveal="in"] .career-map__playhead {
    display: block;
    position: absolute;
    top: 0;
    bottom: 1.75rem;
    width: 1px;
    background: var(--accent);
    animation: career-sweep 1400ms linear both;
  }
}
```
(A regra genérica de Reveal também aplica fade ao `figure` inteiro; as barras ganham o crescimento.)

- [ ] **Step 4: Montar na seção** — `experience-section.tsx`, logo após o `<Reveal><SectionHeading …/></Reveal>`:
```tsx
        <CareerMap content={content} now={currentYearMonth(new Date())} />
```
(imports `CareerMap` e `currentYearMonth`).

### Task 3.4: Trilho de provas

**Files:** Modify `src/components/sections/proof-section.tsx`, `src/styles/sections.css`; Delete `src/components/cards/metric-card.tsx`

- [ ] **Step 1: Reescrever `proof-section.tsx`**

```tsx
import type { CSSProperties } from "react";

import { SectionWrapper } from "@/components/layout/section-wrapper";
import { CountUp } from "@/components/shared/count-up";
import type { SiteContent } from "@/i18n";

type ProofSectionProps = { content: SiteContent };

// Each proof links to where it is evidenced; the destination name is a proper noun (same in every locale).
const proofTargets = {
  publishedApps: { href: "#atlas", destination: "Atlas" },
  whiteLabel: { href: "#atlas", destination: "Atlas" },
  pages: { href: "#uniguacu", destination: "UNIGUAÇU" },
  devbox: { href: "#devbox", destination: "DevBox" },
} satisfies Record<keyof SiteContent["proofs"]["items"], { href: string; destination: string }>;

function ProofValue({ value }: { value: string }) {
  const match = value.match(/^(\d+)(\+)?$/);
  if (!match) return <>{value}</>;
  return (
    <>
      <span aria-hidden="true">
        <CountUp to={Number(match[1])} suffix={match[2] ?? ""} />
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export function ProofSection({ content }: ProofSectionProps) {
  const proofs = Object.entries(proofTargets) as Array<[keyof typeof proofTargets, (typeof proofTargets)[keyof typeof proofTargets]]>;

  return (
    <SectionWrapper className="py-0 sm:py-0">
      <ul aria-label={content.proofs.ariaLabel} className="proof-rail" data-reveal="">
        {proofs.map(([key, target], index) => {
          const proof = content.proofs.items[key];
          return (
            <li key={key} style={{ "--i": index } as CSSProperties}>
              <a href={target.href}>
                <span className="proof-rail__value">
                  <ProofValue value={proof.value} />
                </span>
                <span className="proof-rail__label">{proof.label}</span>
                <span className="proof-rail__context">{proof.context}</span>
                <span className="proof-rail__destination" aria-hidden="true">→ {target.destination}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </SectionWrapper>
  );
}
```

- [ ] **Step 2: CSS (append em `sections.css`)**

```css
/* ---------- Proof rail ---------- */
.proof-rail {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
  border-block: 1px solid var(--border);
}
@media (min-width: 768px) {
  .proof-rail { grid-template-columns: 1.35fr repeat(3, minmax(0, 1fr)); } /* G7: asymmetry */
}
.proof-rail li { position: relative; border-left: 1px solid var(--border); }
.proof-rail li:nth-child(odd) { border-left: 0; }
@media (min-width: 768px) {
  .proof-rail li:nth-child(odd) { border-left: 1px solid var(--border); }
  .proof-rail li:first-child { border-left: 0; }
}
@media (max-width: 767px) {
  .proof-rail li:nth-child(n + 3) { border-top: 1px solid var(--border); }
}
.proof-rail li::before {
  content: "";
  position: absolute;
  inset: -1px 0 auto;
  height: 1px;
  background: var(--accent);
  transform-origin: left;
  scale: 1 1;
}
.proof-rail a {
  display: flex;
  height: 100%;
  min-height: 44px;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.1rem 1rem 1.25rem;
}
.proof-rail a:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
.proof-rail__value { font-size: 1.65rem; font-weight: 600; line-height: 1; letter-spacing: -0.02em; color: var(--foreground); }
@media (min-width: 640px) { .proof-rail__value { font-size: 1.875rem; } }
.proof-rail__label { font-size: 0.875rem; font-weight: 500; color: var(--foreground); }
.proof-rail__context { font-size: 0.875rem; color: var(--muted-foreground); }
.proof-rail__destination {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent);
  opacity: 0;
}
@media (hover: hover) and (pointer: fine) {
  .proof-rail a:is(:hover, :focus-visible) .proof-rail__destination { opacity: 1; }
  html[data-motion="full"] .proof-rail__destination { transition: opacity var(--motion-quick) var(--ease-out); }
}
/* Receives the Hero handoff: the top hairline of each segment draws on entry. */
html[data-js][data-motion="full"] .proof-rail[data-reveal="pending"] li::before { scale: 0 1; }
html[data-js][data-motion="full"] .proof-rail[data-reveal="in"] li::before {
  transition: scale var(--motion-draw) var(--ease-out);
  transition-delay: calc(var(--i) * var(--stagger-step));
}
```

- [ ] **Step 3:** `git rm src/components/cards/metric-card.tsx` e confirmar `grep -rn "metric-card" src` vazio.

### Task 3.5: Indicador de seção ativa no header

**Files:** Modify `src/components/layout/site-header.tsx`, `src/styles/sections.css`

**Interfaces:**
- Produces: `aria-current="location"` no link ativo (desktop e sheet mobile); `<span class="nav-indicator">`.

- [ ] **Step 1: Estado e observer** — em `SiteHeader`, adicionar:
```tsx
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveHref(`#${visible.target.id}`);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
    // navItems is rebuilt each render but its hrefs are constant.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const link = navRef.current?.querySelector<HTMLAnchorElement>(`a[href="${activeHref}"]`);
    setIndicator(link ? { x: link.offsetLeft, width: link.offsetWidth } : null);
  }, [activeHref]);
```
(importar `useRef`).

- [ ] **Step 2: Markup do nav desktop**
```tsx
            <nav ref={navRef} className="relative hidden items-center gap-4 lg:flex xl:gap-6">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={activeHref === item.href ? "location" : undefined}
                  className="text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:text-foreground"
                >
                  {item.label}
                </a>
              ))}
              {indicator ? (
                <span
                  aria-hidden="true"
                  className="nav-indicator"
                  style={{ transform: `translateX(${indicator.x}px)`, width: indicator.width }}
                />
              ) : null}
            </nav>
```
No sheet mobile, adicionar `aria-current={activeHref === item.href ? "location" : undefined}` e a classe `aria-[current=location]:bg-muted`.

- [ ] **Step 3: CSS (append)**
```css
/* ---------- Header active indicator ---------- */
.nav-indicator {
  position: absolute;
  left: 0;
  bottom: -0.55rem;
  height: 1px;
  background: var(--accent);
}
html[data-motion="full"] .nav-indicator {
  transition: transform var(--motion-base) var(--ease-out), width var(--motion-base) var(--ease-out);
}
```

### Task 3.6: E2E da E3

**Files:** Create `tests/e2e/career-map.spec.ts`, `tests/e2e/header.spec.ts`

- [ ] **Step 1: `career-map.spec.ts`**

```ts
import { expect, test } from "@playwright/test";
import { LOCALES, setLocale } from "./fixtures";

const lanesOf = (page: import("@playwright/test").Page) =>
  page.locator(".career-map__bars li").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.querySelector("a")!.getAttribute("href")!, getComputedStyle(el).getPropertyValue("--lane").trim()])),
  );

for (const locale of LOCALES) {
  test(`mapa ${locale}: 5 barras-link com nome e período`, async ({ page, context }) => {
    await setLocale(context, locale);
    await page.goto("/");
    const links = page.locator(".career-map__bars a");
    await expect(links).toHaveCount(5);
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
    await expect(page.locator('.career-map__bars a[href="#atlas"]')).toHaveAccessibleName(/Atlas.*2024.*2026/);
  });
}

test("coexistência vira trilhas paralelas (não sequência)", async ({ page }) => {
  await page.goto("/");
  const lane = await lanesOf(page);
  expect(lane["#atlas"]).not.toBe(lane["#slingui"]);
  expect(lane["#gocoffee"]).not.toBe(lane["#atlas"]);
});

test("natureza não depende só de cor: tracejado + legenda", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('.career-map__bars li[data-kind="operations"] a').first()).toHaveCSS("border-top-style", "dashed");
  await expect(page.locator(".career-map__legend [data-kind]")).toHaveCount(2);
  await expect(page.locator('.career-map__bars a[href="#uniguacu"]')).toContainText(/atual|current/);
});

for (const width of [390, 1440]) {
  test(`mapa sem texto sobreposto @ ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const boxes = await page.locator(".career-map__bars a").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i], b = boxes[j];
        const overlap = a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        expect(overlap, `barras ${i} e ${j} se sobrepõem`).toBe(false);
      }
    }
  });
}
```

- [ ] **Step 2: `header.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("aria-current acompanha a seção visível", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#projetos");
  await expect(page.locator('header nav a[aria-current="location"]')).toHaveAttribute("href", "#projetos");
  await page.goto("/#sobre");
  await expect(page.locator('header nav a[aria-current="location"]')).toHaveAttribute("href", "#sobre");
});

test("provas são links para a origem real", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator(".proof-rail a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(["#atlas", "#atlas", "#uniguacu", "#devbox"]);
});
```

- [ ] **Step 3: Validação + G7 (provas) + commit**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check && BASELINE_STAGE=e3 pnpm test:baseline`
Apresentar screenshots do trilho de provas e do mapa (390/768/1440) para G7 (assimetria). Após aprovação:
```bash
git add src tests docs/superpowers/baselines/e3
git commit -m "feat(experience): add career timeline, proof rail and active section nav"
```

**Critérios de aceite E3:** unit (lanes, períodos = strings atuais) verde; mapa com 5 links, trilhas paralelas corretas, sem sobreposição; provas com destinos reais; `aria-current` correto; `metric-card.tsx` removido; G5 respeitado; G7 aprovado.

---

## E4 — DiagramFigure, `--p`, ScrollProgress e Atlas

**Objetivo:** Infra mínima compartilhada de diagramas e o diagrama do Atlas (§4.3).

**Dependências:** E3.

**Arquivos:** novos — `src/components/diagrams/{diagram-figure,atlas-diagram}.tsx`, `src/components/motion/scroll-progress.tsx`, `src/styles/diagrams.css`, `tests/e2e/diagrams.spec.ts`. Alterados — `src/components/cards/experience-card.tsx` (Atlas), `src/i18n/{types.ts,locales/*}`, `src/app/globals.css`. **Não tocar:** Hero, mapa, provas.

### Task 4.1: i18n do Atlas

**Files:** Modify `src/i18n/types.ts`, `src/i18n/locales/pt-BR.ts`, `src/i18n/locales/en-US.ts`

**Interfaces:** Produces `SiteContent["experience"]["atlas"]["diagram"]: { caption: string; base: string; clients: string; apps: string; pipeline: [string, string, string]; tools: string }`.

- [ ] **Step 1:** tipo em `atlas`: `diagram: { caption: string; base: string; clients: string; apps: string; pipeline: [string, string, string]; tools: string };`
- [ ] **Step 2:** pt-BR:
```ts
      diagram: {
        caption:
          "White label na Atlas: uma base de código atendendo 3 clientes; 4 apps publicados na Play Store e na App Store; build, testes e distribuição automatizados com CodeMagic e GitHub Actions.",
        base: "1 base",
        clients: "3 clientes white label",
        apps: "4 apps publicados",
        pipeline: ["build", "testes", "distribuição"],
        tools: "CodeMagic · GitHub Actions",
      },
```
en-US:
```ts
      diagram: {
        caption:
          "White label at Atlas: one codebase serving 3 clients; 4 apps published on the Play Store and the App Store; build, tests and distribution automated with CodeMagic and GitHub Actions.",
        base: "1 codebase",
        clients: "3 white-label clients",
        apps: "4 published apps",
        pipeline: ["build", "tests", "distribution"],
        tools: "CodeMagic · GitHub Actions",
      },
```

### Task 4.2: `--p`, DiagramFigure e ScrollProgress

**Files:** Create `src/components/diagrams/diagram-figure.tsx`, `src/components/motion/scroll-progress.tsx`, `src/styles/diagrams.css`; Modify `src/app/globals.css`

**Interfaces:**
- Produces:
  - `<DiagramFigure caption className? children>` → `figure.diagram > .diagram-scrub > .diagram-canvas[data-reveal] + figcaption.sr-only`
  - `<ScrollProgress>{children}</ScrollProgress>` → escreve `--p` (0..1) no wrapper `.diagram-scrub` e `data-scrub` quando ativo (desktop ≥1024, motion full, visível)
  - CSS: `@property --p` (initial 1); convenção `--s-<etapa>: clamp(0, (var(--p) - A) / (B - A), 1)`

- [ ] **Step 1: `scroll-progress.tsx`**

```tsx
"use client";

import { useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { useMotionPolicy } from "@/lib/motion/use-motion-policy";

const DESKTOP = "(min-width: 1024px)";

function ScrollDriver({ target }: { target: RefObject<HTMLDivElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.85", "center 0.45"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => target.current?.style.setProperty("--p", v.toFixed(4)));
  useEffect(() => {
    const el = target.current;
    el?.style.setProperty("--p", scrollYProgress.get().toFixed(4));
    return () => el?.style.removeProperty("--p");
  }, [scrollYProgress, target]);
  return null;
}

/** Desktop + full motion + visible ⇒ --p follows scroll. Otherwise --p is left to CSS (transition or final 1). */
export function ScrollProgress({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { reduced } = useMotionPolicy();
  const [desktop, setDesktop] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrubbing = desktop && !reduced;

  return (
    <div ref={ref} className="diagram-scrub" data-scrub={scrubbing ? "" : undefined}>
      {scrubbing && visible ? <ScrollDriver target={ref} /> : null}
      {children}
    </div>
  );
}
```

- [ ] **Step 2: `diagram-figure.tsx`**

```tsx
import type { ReactNode } from "react";

import { ScrollProgress } from "@/components/motion/scroll-progress";
import { cn } from "@/lib/utils";

type DiagramFigureProps = {
  caption: string;
  className?: string;
  children: ReactNode;
};

/** Shared shell only: figure + caption + progress driver. Each diagram owns its geometry and stages. */
export function DiagramFigure({ caption, className, children }: DiagramFigureProps) {
  return (
    <figure className={cn("diagram", className)}>
      <ScrollProgress>
        <div className="diagram-canvas" data-reveal="">
          {children}
        </div>
      </ScrollProgress>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
```

- [ ] **Step 3: `src/styles/diagrams.css`** (importar em `globals.css` após `sections.css`)

```css
/* Unregistered or unsupported ⇒ --p behaves as 1 (final state). */
@property --p {
  syntax: "<number>";
  inherits: true;
  initial-value: 1;
}

.diagram { margin: 0; }
.diagram-canvas { position: relative; }
.diagram-canvas svg { display: block; width: 100%; height: auto; overflow: visible; }

/* Orientation: horizontal (md+) vs vertical (base). Inactive orientation is display:none (out of the a11y tree). */
.diagram [data-orientation="vertical"] { display: block; }
.diagram [data-orientation="horizontal"] { display: none; }
@media (min-width: 768px) {
  .diagram [data-orientation="vertical"] { display: none; }
  .diagram [data-orientation="horizontal"] { display: block; }
}

/* Engine 2 (mobile/tablet, full motion): --p transitions 0 → 1 once on entry. */
html[data-js][data-motion="full"] .diagram-canvas[data-reveal="pending"] { --p: 0; }
html[data-js][data-motion="full"] .diagram-canvas[data-reveal="in"] {
  transition:
    --p var(--diagram-duration, 1800ms) linear,
    opacity var(--motion-reveal) var(--ease-out),
    translate var(--motion-reveal) var(--ease-out);
}
/* Engine 1 (desktop, full motion): ScrollProgress writes --p; no lag. */
html[data-js][data-motion="full"] [data-scrub] .diagram-canvas[data-reveal="in"] {
  transition: opacity var(--motion-reveal) var(--ease-out), translate var(--motion-reveal) var(--ease-out);
}
/* Engine 3 (reduced / print): final. */
html[data-motion="reduced"] .diagram-canvas { --p: 1 !important; }
@media print { .diagram-canvas { --p: 1 !important; } }

/* Shared drawing primitives. */
.diagram [data-edge] {
  fill: none;
  stroke: var(--muted-foreground);
  stroke-width: 1.25;
  stroke-dasharray: 1;
  stroke-dashoffset: calc(1 - var(--s, 1));
}
.diagram [data-node] { opacity: var(--s, 1); }
.diagram .diagram-labels { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; pointer-events: none; }
.diagram .diagram-labels li {
  position: absolute;
  translate: -50% -50%;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  color: var(--foreground);
  opacity: var(--s, 1);
}

@media (forced-colors: active) {
  .diagram [data-edge] { stroke: CanvasText; }
  .diagram [data-node] :is(circle, rect) { fill: Canvas; stroke: CanvasText; }
}
```

### Task 4.3: Diagrama do Atlas

**Files:** Create `src/components/diagrams/atlas-diagram.tsx`; Modify `src/styles/diagrams.css`, `src/components/cards/experience-card.tsx`

**Interfaces:**
- Consumes: `DiagramFigure`, `SiteContent["experience"]["atlas"]["diagram"]`.
- Produces: `<AtlasDiagram copy={…} />`.

- [ ] **Step 1: `atlas-diagram.tsx`**

```tsx
import type { CSSProperties } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["experience"]["atlas"]["diagram"];
type Point = { x: number; y: number };

/*
 * Stages on --p (G4: calibrate ranges here only):
 *   base     0.00–0.12   1 codebase node
 *   split    0.12–0.40   three branches (aggregate: no per-client identity)
 *   clients  0.32–0.48   client nodes settle
 *   apps     0.48–0.62   one aggregate link → "4 apps" block (no client→app mapping exists)
 *   stores   0.62–0.80   apps → Play Store · App Store
 *   pipeline 0.78–1.00   build · tests · distribution rail
 * Horizontal geometry is 640×240; vertical is the transpose (240×640).
 */
const W = 640;
const H = 240;
const P = {
  base: { x: 56, y: 100 },
  fork: { x: 140, y: 100 },
  clients: [{ x: 236, y: 40 }, { x: 236, y: 100 }, { x: 236, y: 160 }],
  group: { x: 280, y: 100 },
  apps: { x: 400, y: 100 },
  play: { x: 572, y: 64 },
  apple: { x: 572, y: 136 },
  rail: [{ x: 120, y: 214 }, { x: 330, y: 214 }, { x: 540, y: 214 }],
} as const;

const stage = (a: number, b: number) => ({ "--s": `clamp(0, (var(--p) - ${a}) / ${b - a}, 1)` }) as CSSProperties;
const T = (p: Point, vertical: boolean) => (vertical ? { x: p.y, y: p.x } : p);
const line = (a: Point, b: Point, v: boolean) => {
  const s = T(a, v);
  const e = T(b, v);
  return `M ${s.x} ${s.y} L ${e.x} ${e.y}`;
};
const curve = (a: Point, b: Point, v: boolean) => {
  const s = T(a, v);
  const e = T(b, v);
  const mid = v ? { x: s.x, y: (s.y + e.y) / 2 } : { x: (s.x + e.x) / 2, y: s.y };
  const mid2 = v ? { x: e.x, y: (s.y + e.y) / 2 } : { x: (s.x + e.x) / 2, y: e.y };
  return `M ${s.x} ${s.y} C ${mid.x} ${mid.y} ${mid2.x} ${mid2.y} ${e.x} ${e.y}`;
};
const pct = (p: Point, v: boolean) => {
  const t = T(p, v);
  return { left: `${(t.x / (v ? H : W)) * 100}%`, top: `${(t.y / (v ? W : H)) * 100}%` };
};

function Orientation({ copy, vertical }: { copy: Copy; vertical: boolean }) {
  const v = vertical;
  const view = v ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`;
  return (
    <div className="atlas-diagram__frame" data-orientation={v ? "vertical" : "horizontal"}>
      <svg viewBox={view} aria-hidden="true">
        <g data-node="" style={stage(0, 0.12)}>
          <circle cx={T(P.base, v).x} cy={T(P.base, v).y} r={9} className="atlas-diagram__base" />
        </g>
        {P.clients.map((c, i) => (
          <path key={`split-${i}`} d={curve(P.fork, c, v)} pathLength={1} data-edge="" data-accent="" style={stage(0.12 + i * 0.04, 0.4)} />
        ))}
        <path d={line(P.base, P.fork, v)} pathLength={1} data-edge="" data-accent="" style={stage(0.08, 0.16)} />
        {P.clients.map((c, i) => (
          <g key={`client-${i}`} data-node="" style={stage(0.32 + i * 0.04, 0.48)}>
            <circle cx={T(c, v).x} cy={T(c, v).y} r={5} className="atlas-diagram__client" />
          </g>
        ))}
        <path d={line(P.group, P.apps, v)} pathLength={1} data-edge="" style={stage(0.48, 0.58)} />
        <g data-node="" style={stage(0.55, 0.62)}>
          <rect x={T(P.apps, v).x - 10} y={T(P.apps, v).y - 10} width={20} height={20} rx={4} className="atlas-diagram__apps" />
        </g>
        <path d={curve(P.apps, P.play, v)} pathLength={1} data-edge="" style={stage(0.62, 0.76)} />
        <path d={curve(P.apps, P.apple, v)} pathLength={1} data-edge="" style={stage(0.64, 0.8)} />
        <path d={line(P.rail[0], P.rail[2], v)} pathLength={1} data-edge="" className="atlas-diagram__rail" style={stage(0.78, 1)} />
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        <li style={{ ...pct({ x: P.base.x, y: P.base.y + 26 }, v), ...stage(0.05, 0.12) }}>{copy.base}</li>
        <li style={{ ...pct({ x: P.clients[2].x, y: P.clients[2].y + 24 }, v), ...stage(0.4, 0.48) }}>{copy.clients}</li>
        <li style={{ ...pct({ x: P.apps.x, y: P.apps.y + 28 }, v), ...stage(0.56, 0.62) }}>{copy.apps}</li>
        <li style={{ ...pct(P.play, v), ...stage(0.72, 0.8) }} lang="en">Play Store</li>
        <li style={{ ...pct(P.apple, v), ...stage(0.74, 0.8) }} lang="en">App Store</li>
        {copy.pipeline.map((step, i) => (
          <li key={step} style={{ ...pct({ x: P.rail[i].x, y: P.rail[i].y - 14 }, v), ...stage(0.8 + i * 0.05, 0.92 + i * 0.03) }}>
            {step}
          </li>
        ))}
        <li style={{ ...pct({ x: P.rail[1].x, y: P.rail[1].y + 16 }, v), ...stage(0.9, 1) }} className="atlas-diagram__tools">
          {copy.tools}
        </li>
      </ul>
    </div>
  );
}

export function AtlasDiagram({ copy }: { copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="atlas-diagram">
      <Orientation copy={copy} vertical={false} />
      <Orientation copy={copy} vertical />
    </DiagramFigure>
  );
}
```

- [ ] **Step 2: CSS do Atlas (append em `diagrams.css`)**
```css
/* ---------- Atlas ---------- */
.atlas-diagram { --diagram-duration: 1800ms; }
.atlas-diagram__frame { position: relative; }
.atlas-diagram [data-orientation="vertical"] { max-width: 15rem; margin-inline: auto; }
.atlas-diagram [data-edge][data-accent] { stroke: var(--pillar-mobile); }
.atlas-diagram__base { fill: var(--pillar-mobile); }
.atlas-diagram__client { fill: var(--background); stroke: var(--pillar-mobile); stroke-width: 1.5; }
.atlas-diagram__apps { fill: var(--background); stroke: var(--foreground); stroke-width: 1.5; }
.atlas-diagram__rail { stroke: var(--accent); }
.atlas-diagram__tools { color: var(--muted-foreground) !important; letter-spacing: 0.06em !important; text-transform: none !important; }
```

- [ ] **Step 3: Montar no card** — em `AtlasCaseCard`, após o `ExperienceHeader`:
```tsx
        <AtlasDiagram copy={atlas.diagram} />
```
(import `AtlasDiagram`).

### Task 4.4: E2E de diagramas

**Files:** Create `tests/e2e/diagrams.spec.ts`

- [ ] **Step 1**

```ts
import { expect, test } from "@playwright/test";
import { runningSystemAnimations } from "./fixtures";

const pOf = (page: import("@playwright/test").Page, selector: string) =>
  page.locator(`${selector} .diagram-canvas`).evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")));

test("Atlas: figure com caption factual; uma orientação na árvore de a11y", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const figure = page.locator(".atlas-diagram");
  await expect(figure.locator("figcaption")).toContainText(/3/);
  await expect(figure.locator('[data-orientation="horizontal"]')).toBeHidden();
  await expect(figure.locator('[data-orientation="vertical"]')).toBeVisible();
});

test("Atlas: nenhuma ligação individual cliente → app", async ({ page }) => {
  await page.goto("/");
  // Exactly one edge reaches the apps block: the aggregate link.
  const toApps = await page.locator('.atlas-diagram [data-orientation="horizontal"] [data-edge]').evaluateAll((els) =>
    els.filter((el) => /L 400 100$/.test(el.getAttribute("d") ?? "")).length,
  );
  expect(toApps).toBe(1);
});

test("sem JS e reduced: diagrama no estado final (--p = 1)", async ({ browser }) => {
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const page1 = await nojs.newPage();
  await page1.goto("/");
  expect(await pOf(page1, ".atlas-diagram")).toBe(1);
  await nojs.close();
  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const page2 = await reduced.newPage();
  await page2.goto("/");
  expect(await pOf(page2, ".atlas-diagram")).toBe(1);
  await page2.locator(".atlas-diagram").scrollIntoViewIfNeeded();
  expect(await runningSystemAnimations(page2, ".diagram")).toEqual([]);
  await reduced.close();
});

test("desktop: --p acompanha o scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#atlas").scrollIntoViewIfNeeded();
  const canvas = page.locator(".atlas-diagram .diagram-canvas");
  await canvas.evaluate((el) => el.scrollIntoView({ block: "end" }));
  const early = await pOf(page, ".atlas-diagram");
  await canvas.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect.poll(() => pOf(page, ".atlas-diagram")).toBeGreaterThan(early);
});

test("resize desktop→mobile: diagrama cai no estado final", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator(".atlas-diagram").scrollIntoViewIfNeeded();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => pOf(page, ".atlas-diagram")).toBe(1);
});
```

- [ ] **Step 2: Validação + medição + G4 (Atlas)**

```bash
npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check
# Protocolo de medição (mesmos comandos da Task 2.11 Step 1), saída em docs/superpowers/baselines/e4/
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e4
BASELINE_STAGE=e4 pnpm test:baseline
```
Apresentar capturas do Atlas em `--p` 0.25 / 0.5 / 0.75 / 1 (desktop) e vertical (mobile) para G4. Após aprovação:
```bash
git add src tests docs/superpowers/baselines/e4
git commit -m "feat(experience): add atlas white-label diagram with shared scroll progress"
```

**Performance gate E4:** JS ≤ E0 + 5 KB; main thread sem regressão > 10%; CLS ≤ 0.05 (o SVG reserva altura pelo `viewBox`).
**Critérios de aceite E4:** testes de diagrama verdes; somente fatos agregados; uma orientação acessível por vez; G4 aprovado para o Atlas.

---

## E5 — Modelo de evidências e matriz

**Objetivo:** Relações capacidade ↔ fonte como dados tipados, provadas equivalentes às strings atuais **antes** de removê-las; matriz `<table>` (md+) e tags (base), sem duplicação na árvore de acessibilidade.

**Dependências:** E1 (E4 não é necessária).

**Arquivos:** novos — `src/data/evidence.ts`, `src/components/sections/evidence-matrix.tsx`, `tests/unit/evidence.test.ts`, `tests/e2e/capabilities.spec.ts`. Alterados — `src/i18n/{types.ts,locales/*}`, `src/components/sections/capabilities-section.tsx`, `src/components/cards/capability-card.tsx`, `src/styles/sections.css`. **Não tocar:** `thinking.items[].evidence` (texto livre, fora da matriz).

### Task 5.1: Modelo de dados e prova de equivalência (TDD, duas fases)

**Files:** Create `src/data/evidence.ts`, `tests/unit/evidence.test.ts`; Modify `src/i18n/{types.ts,locales/*}`

**Interfaces:**
- Produces:
  - `type CapabilityId = "web" | "mobile" | "product" | "architecture" | "ai"`
  - `type SourceId = "uniguacu" | "atlas" | "slingui" | "marcondes" | "devbox" | "clawdex" | "spark" | "pdfTranscribe" | "formApi" | "postIa" | "unipds"`
  - `CAPABILITIES: Record<CapabilityId, { pillar?: "web" | "mobile" | "product" | "ai"; status: "core" | "deepening" }>`
  - `SOURCES: Record<SourceId, { kind: "experience" | "project" | "lab" | "education"; target?: \`#${string}\` }>`
  - `EVIDENCE: Record<CapabilityId, readonly SourceId[]>` (ordem = ordem de exibição)
  - `SOURCE_ORDER: readonly SourceId[]` (colunas da matriz)
  - i18n: `evidenceSources: Record<SourceId, { name: string; short: string }>`

Nota de modelo: a spec §6.6 sugere uma lista de pares; este plano usa `Record<CapabilityId, readonly SourceId[]>` porque a **ordem por capacidade** precisa ser preservada para provar equivalência com as strings atuais. É o mesmo conteúdo relacional (pares derivam trivialmente). Fonte `gocoffee` não aparece em nenhuma evidência atual e por isso não entra.

- [ ] **Step 1: i18n `evidenceSources`** — `types.ts`:
```ts
  evidenceSources: Record<
    "uniguacu" | "atlas" | "slingui" | "marcondes" | "devbox" | "clawdex" | "spark" | "pdfTranscribe" | "formApi" | "postIa" | "unipds",
    { name: string; short: string }
  >;
```
pt-BR:
```ts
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
```
en-US: igual, exceto `unipds: { name: "Graduate program in Applied AI Engineering (UNIPDS, in progress)", short: "UNIPDS program" }`.

- [ ] **Step 2: Teste — fase A (equivalência contra o i18n atual)**

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { CAPABILITIES, EVIDENCE, SOURCES, SOURCE_ORDER, type CapabilityId } from "../../src/data/evidence.ts";
import { enUS } from "../../src/i18n/locales/en-US.ts";
import { ptBR } from "../../src/i18n/locales/pt-BR.ts";

const LOCALES = [["pt-BR", ptBR], ["en-US", enUS]] as const;

// PHASE A — migration proof against the strings currently in i18n (before they are removed).
const currentString = (content: typeof ptBR, id: CapabilityId) =>
  id === "ai" ? content.capabilities.deepening.evidence : content.capabilities.items[id].evidence;

for (const [locale, content] of LOCALES) {
  test(`${locale}: dados reproduzem exatamente as evidências atuais`, () => {
    for (const id of Object.keys(CAPABILITIES) as CapabilityId[]) {
      const derived = EVIDENCE[id].map((source) => content.evidenceSources[source].name).join(" · ");
      assert.equal(derived, currentString(content, id), `capacidade ${id}`);
    }
  });
}

test("integridade: toda fonte usada existe, aparece nas colunas e tem nome nos dois locales", () => {
  const used = new Set(Object.values(EVIDENCE).flat());
  for (const source of used) {
    assert.ok(SOURCES[source], source);
    assert.ok(SOURCE_ORDER.includes(source), source);
    for (const [, content] of LOCALES) assert.ok(content.evidenceSources[source].name, source);
  }
  assert.equal(new Set(SOURCE_ORDER).size, SOURCE_ORDER.length);
  assert.deepEqual([...used].sort(), [...SOURCE_ORDER].sort());
});

test("toda capacidade tem ao menos uma evidência", () => {
  for (const [id, sources] of Object.entries(EVIDENCE)) assert.ok(sources.length > 0, id);
});
```

- [ ] **Step 3:** `pnpm test:unit` → FAIL (módulo inexistente).

- [ ] **Step 4: `src/data/evidence.ts`**

```ts
export type CapabilityId = "web" | "mobile" | "product" | "architecture" | "ai";
export type SourceId =
  | "uniguacu" | "atlas" | "slingui" | "marcondes" | "devbox" | "clawdex"
  | "spark" | "pdfTranscribe" | "formApi" | "postIa" | "unipds";
export type Pillar = "web" | "mobile" | "product" | "ai";

export const CAPABILITIES = {
  web: { pillar: "web", status: "core" },
  mobile: { pillar: "mobile", status: "core" },
  product: { pillar: "product", status: "core" },
  architecture: { status: "core" },
  ai: { pillar: "ai", status: "deepening" },
} as const satisfies Record<CapabilityId, { pillar?: Pillar; status: "core" | "deepening" }>;

export const SOURCES = {
  uniguacu: { kind: "experience", target: "#uniguacu" },
  atlas: { kind: "experience", target: "#atlas" },
  slingui: { kind: "experience", target: "#slingui" },
  marcondes: { kind: "experience", target: "#marcondes" },
  devbox: { kind: "project", target: "#devbox" },
  clawdex: { kind: "project", target: "#clawdex" },
  spark: { kind: "project" },
  pdfTranscribe: { kind: "project" },
  formApi: { kind: "lab" },
  postIa: { kind: "lab" },
  unipds: { kind: "education" },
} as const satisfies Record<SourceId, { kind: "experience" | "project" | "lab" | "education"; target?: `#${string}` }>;

/** Which capability has evidence where. Order per capability = display order. */
export const EVIDENCE = {
  web: ["uniguacu", "slingui", "pdfTranscribe"],
  mobile: ["atlas", "spark", "formApi"],
  product: ["atlas", "slingui", "uniguacu", "marcondes", "clawdex"],
  architecture: ["atlas", "slingui", "devbox"],
  ai: ["clawdex", "postIa", "devbox", "unipds"],
} as const satisfies Record<CapabilityId, readonly SourceId[]>;

/** Matrix columns: experiences, then projects, labs, education. */
export const SOURCE_ORDER = [
  "uniguacu", "atlas", "slingui", "marcondes",
  "devbox", "clawdex", "spark", "pdfTranscribe",
  "formApi", "postIa", "unipds",
] as const satisfies readonly SourceId[];

export const hasEvidence = (capability: CapabilityId, source: SourceId) =>
  (EVIDENCE[capability] as readonly SourceId[]).includes(source);
```

- [ ] **Step 5:** `pnpm test:unit` → PASS (fase A verde). **Só prosseguir com a fase A verde.**

- [ ] **Step 6: Fase B — remover a fonte antiga.** Em `types.ts`, remover `evidence: string;` do tipo `Capability`. Remover as linhas `evidence:` de `capabilities.items.*` e `capabilities.deepening` nos dois locales. No teste, substituir o bloco "PHASE A" por um snapshot literal (mesmos valores, agora congelados):

```ts
// PHASE B — strings removed from i18n; the derived text is frozen here (same values proven in phase A).
const FROZEN = {
  "pt-BR": {
    web: "UNIGUAÇU · Slingui · PDF Transcribe",
    mobile: "Atlas · Spark · formAPI",
    product: "Atlas · Slingui · UNIGUAÇU · Marcondes · ClawDex",
    architecture: "Atlas · Slingui · DevBox",
    ai: "ClawDex · Post.IA · DevBox · Pós-graduação em Engenharia de IA Aplicada (UNIPDS, em andamento)",
  },
  "en-US": {
    web: "UNIGUAÇU · Slingui · PDF Transcribe",
    mobile: "Atlas · Spark · formAPI",
    product: "Atlas · Slingui · UNIGUAÇU · Marcondes · ClawDex",
    architecture: "Atlas · Slingui · DevBox",
    ai: "ClawDex · Post.IA · DevBox · Graduate program in Applied AI Engineering (UNIPDS, in progress)",
  },
} as const;

for (const [locale, content] of LOCALES) {
  test(`${locale}: evidências derivadas permanecem idênticas às originais`, () => {
    for (const id of Object.keys(CAPABILITIES) as CapabilityId[]) {
      const derived = EVIDENCE[id].map((source) => content.evidenceSources[source].name).join(" · ");
      assert.equal(derived, FROZEN[locale][id], `capacidade ${id}`);
    }
  });
}
```

- [ ] **Step 7:** `pnpm test:unit` → PASS; `npx tsc --noEmit` → falha apenas em `capability-card.tsx` (resolvido na próxima task).

### Task 5.2: Matriz, tags e seção

**Files:** Create `src/components/sections/evidence-matrix.tsx`; Modify `src/components/cards/capability-card.tsx`, `src/components/sections/capabilities-section.tsx`, `src/styles/sections.css`, `src/i18n/{types.ts,locales/*}`

**Interfaces:**
- Produces: `<EvidenceMatrix content />`; `CapabilityCard` com `evidence: Array<{ id: SourceId; name: string; target?: string }>` no lugar de `capability.evidence`; i18n `capabilities.labels.matrixCaption`, `capabilities.labels.hasEvidence`, `capabilities.labels.noEvidence`.

- [ ] **Step 1: i18n** — `capabilities.labels` ganha `matrixCaption`, `hasEvidence`, `noEvidence`. pt-BR: `"Matriz de evidências: onde cada capacidade aparece"`, `"há evidência"`, `"sem evidência"`; en-US: `"Evidence matrix: where each capability shows"`, `"evidence"`, `"no evidence"`.

- [ ] **Step 2: `evidence-matrix.tsx`**

```tsx
import type { CSSProperties } from "react";

import { CAPABILITIES, SOURCES, SOURCE_ORDER, hasEvidence, type CapabilityId } from "@/data/evidence";
import type { SiteContent } from "@/i18n";

const ROWS = Object.keys(CAPABILITIES) as CapabilityId[];

// Column highlight without JS: one generated rule per column (static ids, no user input).
const columnRules = SOURCE_ORDER.map(
  (id) => `.evidence-matrix:has([data-col="${id}"] :is(a,span):is(:hover,:focus-visible)) td[data-col="${id}"] { --col-active: 1; }`,
).join("\n");

export function EvidenceMatrix({ content }: { content: SiteContent }) {
  const { labels } = content.capabilities;
  const titleOf = (id: CapabilityId) => (id === "ai" ? content.capabilities.deepening.title : content.capabilities.items[id].title);

  return (
    <div className="evidence-matrix-wrap" data-reveal="">
      <style>{columnRules}</style>
      <table className="evidence-matrix">
        <caption className="sr-only">{labels.matrixCaption}</caption>
        <thead>
          <tr>
            <td />
            {SOURCE_ORDER.map((id) => {
              const source = SOURCES[id];
              const name = content.evidenceSources[id];
              return (
                <th key={id} scope="col" data-col={id}>
                  {"target" in source ? <a href={source.target}>{name.short}</a> : <span tabIndex={0}>{name.short}</span>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, r) => {
            const meta = CAPABILITIES[row];
            const accent = "pillar" in meta ? `var(--pillar-${meta.pillar})` : "var(--foreground)";
            return (
              <tr key={row} data-row={row} data-status={meta.status} style={{ "--row-accent": accent, "--i": r } as CSSProperties}>
                <th scope="row">{titleOf(row)}</th>
                {SOURCE_ORDER.map((col) => {
                  const yes = hasEvidence(row, col);
                  return (
                    <td key={col} data-col={col} data-yes={yes ? "" : undefined}>
                      <span className="evidence-matrix__dot" aria-hidden="true" />
                      <span className="sr-only">{yes ? labels.hasEvidence : labels.noEvidence}</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

Nota: `<span tabIndex={0}>` em cabeçalhos sem âncora existe para que o destaque de coluna também funcione via teclado; não é link, não tem papel interativo além de foco — se o axe acusar, trocar por destaque só no hover e remover o `tabIndex`.

- [ ] **Step 3: `capability-card.tsx`** — prop nova `evidence: Array<{ id: string; name: string; target?: string }>`; substituir o `<p>` de evidência por:
```tsx
        <div className="capability-evidence mt-auto border-t border-border/70 pt-4">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{evidenceLabel}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {evidence.map((item) => (
              <li key={item.id}>
                {item.target ? (
                  <a href={item.target} className="inline-flex min-h-11 items-center rounded-full border border-border/70 px-3 text-xs">{item.name}</a>
                ) : (
                  <span className="inline-flex min-h-11 items-center rounded-full border border-border/70 px-3 text-xs">{item.name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
```
O tipo `Capability` local passa a ser `Omit<…, "evidence">` implícito (o i18n já não tem o campo).

- [ ] **Step 4: `capabilities-section.tsx`** — derivar e passar `evidence`:
```tsx
import { EVIDENCE, SOURCES } from "@/data/evidence";
import { EvidenceMatrix } from "@/components/sections/evidence-matrix";
// …
  const evidenceOf = (id: keyof typeof EVIDENCE) =>
    EVIDENCE[id].map((source) => ({
      id: source,
      name: content.evidenceSources[source].name,
      target: "target" in SOURCES[source] ? SOURCES[source].target : undefined,
    }));
```
`evidence={evidenceOf(key)}` nos 4 cards e `evidence={evidenceOf("ai")}` no card de aprofundamento. Inserir `<EvidenceMatrix content={content} />` entre o heading e o grid de cards. Manter `id="capacidades-product"` no card de produto (Task 2.5).

- [ ] **Step 5: CSS (append em `sections.css`)**
```css
/* ---------- Evidence matrix (md+) / tags (base): one representation at a time ---------- */
.evidence-matrix-wrap { display: none; }
@media (min-width: 768px) {
  .evidence-matrix-wrap { display: block; overflow-x: auto; }
  .capability-evidence { display: none; }
}
.evidence-matrix { width: 100%; border-collapse: collapse; font-size: 0.8125rem; }
.evidence-matrix th { font-weight: 500; text-align: left; color: var(--foreground); padding: 0.5rem; }
.evidence-matrix thead th { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; color: var(--muted-foreground); vertical-align: bottom; writing-mode: vertical-rl; rotate: 180deg; height: 8.5rem; }
.evidence-matrix thead :is(a, span) { display: inline-flex; min-width: 44px; min-height: 44px; align-items: center; justify-content: center; }
.evidence-matrix thead :is(a, span):focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.evidence-matrix tbody tr { border-top: 1px solid var(--border); }
.evidence-matrix tr[data-status="deepening"] { border-top-style: dashed; }
.evidence-matrix td { --col-active: 0; text-align: center; padding: 0.5rem; }
.evidence-matrix__dot { display: inline-block; inline-size: 8px; block-size: 8px; border-radius: 50%; border: 1px solid var(--border); }
.evidence-matrix td[data-yes] .evidence-matrix__dot {
  border-color: transparent;
  background: color-mix(in oklab, var(--row-accent) calc(var(--col-active) * 100%), var(--foreground));
  scale: calc(1 + var(--col-active) * 0.35);
}
html[data-motion="full"] .evidence-matrix td[data-yes] .evidence-matrix__dot { transition: background-color var(--motion-quick), scale var(--motion-quick) var(--ease-settle); }
/* Hero pillar "Produto" lands here: highlight the matching row. */
#capacidades:has(#capacidades-product:target) .evidence-matrix tr[data-row="product"] { background: color-mix(in oklab, var(--pillar-product) 10%, transparent); }
html[data-js][data-motion="full"] .evidence-matrix-wrap[data-reveal="pending"] tbody tr { opacity: 0; }
html[data-js][data-motion="full"] .evidence-matrix-wrap[data-reveal="in"] tbody tr { transition: opacity var(--motion-reveal) var(--ease-out); transition-delay: calc(var(--i) * 80ms); }
@media (forced-colors: active) { .evidence-matrix td[data-yes] .evidence-matrix__dot { background: CanvasText; } }
```

### Task 5.3: E2E de capacidades

**Files:** Create `tests/e2e/capabilities.spec.ts`

- [ ] **Step 1**

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("desktop: tabela semântica, tags ocultas (uma representação na árvore)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const table = page.getByRole("table");
  await expect(table).toBeVisible();
  await expect(table.getByRole("rowheader")).toHaveCount(5);
  await expect(table.getByRole("columnheader")).toHaveCount(11);
  await expect(page.locator(".capability-evidence").first()).toBeHidden();
  const yes = await table.locator("td[data-yes]").count();
  expect(yes).toBe(3 + 3 + 5 + 3 + 4);
});

test("mobile: tags visíveis, tabela fora da árvore", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.locator(".capability-evidence").first()).toBeVisible();
});

test("deep link do pillar Produto destaca a linha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#capacidades-product");
  const bg = await page.locator('tr[data-row="product"]').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe("rgba(0, 0, 0, 0)");
});

test("matriz sem violações axe", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page }).include(".evidence-matrix").analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});
```

- [ ] **Step 2: Validação + G8 + commit**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check && BASELINE_STAGE=e5 pnpm test:baseline`
Apresentar capturas md/lg da seção (G8). Após aprovação:
```bash
git add src tests docs/superpowers/baselines/e5
git commit -m "feat(capabilities): typed evidence model and evidence matrix"
```

**Critérios de aceite E5:** fase A provada antes da remoção (registrar no corpo do commit: "equivalência provada em tests/unit/evidence.test.ts fase A"); tabela semântica no desktop, tags no mobile, nunca as duas na árvore; nenhuma relação perdida (contagem 18); G8 aprovado.

---

## E6 — Projetos: composição, DevBox, ClawDex, Labs

**Objetivo:** Ritmo intensidade → calma → intensidade com respiro físico; diagramas DevBox (§4.6) e ClawDex (§4.7) independentes; Labs como lista.

**Dependências:** E4.

**Arquivos:** novos — `src/components/diagrams/{devbox-diagram,clawdex-diagram}.tsx`, `tests/e2e/projects.spec.ts`. Alterados — `src/components/sections/projects-section.tsx`, `src/components/cards/project-card.tsx`, `src/styles/{diagrams,sections}.css`, `src/i18n/{types.ts,locales/*}`. **Não tocar:** `src/data/projects.ts` (ordem de dados permanece; a composição muda no layout).

### Task 6.1: i18n dos diagramas

**Files:** Modify `src/i18n/{types.ts,locales/*}`

**Interfaces:** Produces `SiteContent["projects"]["diagrams"]`:
```ts
diagrams: {
  devbox: { caption: string; boundary: string };
  clawdex: {
    caption: string;
    agent: string; memory: string; human: string; read: string; mutation: string; free: string;
    states: { preview: string; waiting: string; confirmed: string; execute: string };
  };
};
```

- [ ] **Step 1: pt-BR**
```ts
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
```
en-US:
```ts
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
```

### Task 6.2: Diagrama DevBox

**Files:** Create `src/components/diagrams/devbox-diagram.tsx`; Modify `src/styles/diagrams.css`

**Interfaces:**
- Consumes: `DiagramFigure`, `SelectedProjectCopy["commands"]` (valores reais), `diagrams.devbox`.
- Produces: `<DevboxDiagram commands={string[]} copy={…} />`.

- [ ] **Step 1: Implementar**

```tsx
import type { CSSProperties } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["projects"]["diagrams"]["devbox"];
type Point = { x: number; y: number };

/*
 * Stages on --p (G4):
 *   main      0.00–0.70  inspect → plan → init → up (real order from `built`), playhead travels once
 *   boundary  0.65–0.85  dashed "production" line the rail never crosses
 *   aux       0.80–1.00  doctor · fidelity · down · reset (muted)
 * Horizontal 640×200; vertical = transpose.
 */
const W = 640;
const H = 200;
const MAIN = ["inspect", "plan", "init", "up"];
const MAIN_X = [60, 190, 320, 450];
const RAIL_Y = 70;
const AUX_Y = 150;
const BOUNDARY_X = 570;

const stage = (a: number, b: number) => ({ "--s": `clamp(0, (var(--p) - ${a}) / ${b - a}, 1)` }) as CSSProperties;
const T = (p: Point, v: boolean) => (v ? { x: p.y, y: p.x } : p);
const pct = (p: Point, v: boolean) => {
  const t = T(p, v);
  return { left: `${(t.x / (v ? H : W)) * 100}%`, top: `${(t.y / (v ? W : H)) * 100}%` };
};

function Orientation({ commands, copy, vertical }: { commands: string[]; copy: Copy; vertical: boolean }) {
  const v = vertical;
  const aux = commands.filter((c) => !MAIN.includes(c));
  const main = MAIN.filter((c) => commands.includes(c));
  const a = T({ x: MAIN_X[0], y: RAIL_Y }, v);
  const b = T({ x: MAIN_X[main.length - 1], y: RAIL_Y }, v);
  const bTop = T({ x: BOUNDARY_X, y: 16 }, v);
  const bBottom = T({ x: BOUNDARY_X, y: H - 16 }, v);
  const travel = MAIN_X[main.length - 1] - MAIN_X[0];

  return (
    <div className="devbox-diagram__frame" data-orientation={v ? "vertical" : "horizontal"}>
      <svg viewBox={v ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`} aria-hidden="true">
        <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} pathLength={1} data-edge="" className="devbox-diagram__rail" style={stage(0, 0.7)} />
        {main.map((command, i) => {
          const p = T({ x: MAIN_X[i], y: RAIL_Y }, v);
          return (
            <g key={command} data-node="" style={stage(i * 0.18, i * 0.18 + 0.08)}>
              <circle cx={p.x} cy={p.y} r={6} className="devbox-diagram__node" />
            </g>
          );
        })}
        <g
          className="devbox-diagram__playhead"
          style={{ ...stage(0, 0.7), "--travel": travel, "--vertical": v ? 1 : 0 } as CSSProperties}
        >
          <circle cx={a.x} cy={a.y} r={3.5} />
        </g>
        <path d={`M ${bTop.x} ${bTop.y} L ${bBottom.x} ${bBottom.y}`} pathLength={1} data-edge="" className="devbox-diagram__boundary" style={stage(0.65, 0.85)} />
        {aux.map((command, i) => {
          const p = T({ x: MAIN_X[0] + i * 130, y: AUX_Y }, v);
          return (
            <g key={command} data-node="" style={stage(0.8 + i * 0.04, 0.9 + i * 0.03)}>
              <circle cx={p.x} cy={p.y} r={4} className="devbox-diagram__aux" />
            </g>
          );
        })}
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        {main.map((command, i) => (
          <li key={command} lang="en" style={{ ...pct({ x: MAIN_X[i], y: RAIL_Y - 22 }, v), ...stage(i * 0.18, i * 0.18 + 0.1) }}>
            {command}
          </li>
        ))}
        {aux.map((command, i) => (
          <li key={command} lang="en" className="devbox-diagram__aux-label" style={{ ...pct({ x: MAIN_X[0] + i * 130, y: AUX_Y + 20 }, v), ...stage(0.82 + i * 0.04, 0.92 + i * 0.02) }}>
            {command}
          </li>
        ))}
        <li className="devbox-diagram__boundary-label" style={{ ...pct({ x: BOUNDARY_X + 4, y: 10 }, v), ...stage(0.72, 0.85) }}>
          {copy.boundary}
        </li>
      </ul>
    </div>
  );
}

export function DevboxDiagram({ commands, copy }: { commands: string[]; copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="devbox-diagram">
      <Orientation commands={commands} copy={copy} vertical={false} />
      <Orientation commands={commands} copy={copy} vertical />
    </DiagramFigure>
  );
}
```

- [ ] **Step 2: CSS (append em `diagrams.css`)**
```css
/* ---------- DevBox ---------- */
.devbox-diagram { --diagram-duration: 2000ms; }
.devbox-diagram__frame { position: relative; }
.devbox-diagram [data-orientation="vertical"] { max-width: 13rem; margin-inline: auto; }
.devbox-diagram__rail { stroke: var(--accent) !important; stroke-width: 1.5 !important; }
.devbox-diagram__node { fill: var(--background); stroke: var(--accent); stroke-width: 1.5; }
.devbox-diagram__aux { fill: var(--background); stroke: var(--muted-foreground); stroke-width: 1; }
.devbox-diagram__aux-label { color: var(--muted-foreground) !important; }
.devbox-diagram__boundary { stroke: var(--foreground) !important; stroke-dasharray: 0.02 0.02 !important; stroke-dashoffset: 0 !important; opacity: var(--s, 1); }
.devbox-diagram__boundary-label { color: var(--foreground) !important; }
.devbox-diagram__playhead circle { fill: var(--accent); }
.devbox-diagram__playhead {
  translate:
    calc(var(--s, 1) * var(--travel) * (1 - var(--vertical)) * 1px)
    calc(var(--s, 1) * var(--travel) * var(--vertical) * 1px);
}
```
(O tracejado da fronteira é estático; ela aparece por opacidade — um tracejado não pode ser desenhado por `dashoffset` sem perder o padrão.)

### Task 6.3: Diagrama ClawDex

**Files:** Create `src/components/diagrams/clawdex-diagram.tsx`; Modify `src/styles/diagrams.css`

**Interfaces:**
- Consumes: `DiagramFigure`, `diagrams.clawdex`.
- Produces: `<ClawdexDiagram copy={…} />`; DOM com `[data-state="preview|waiting|confirmed|execute"]` (ordem de documento) e `[data-human]`, `[data-gate]`.

- [ ] **Step 1: Implementar**

```tsx
import type { CSSProperties } from "react";

import { DiagramFigure } from "@/components/diagrams/diagram-figure";
import type { SiteContent } from "@/i18n";

type Copy = SiteContent["projects"]["diagrams"]["clawdex"];
type Point = { x: number; y: number };

/*
 * Stages on --p (G4). INVARIANT (E2E-tested): human ends before gate-open starts.
 *   nodes     0.00–0.10   Discord · agent · Linear
 *   edges     0.05–0.20   Discord → agent ↔ Linear
 *   memory    0.15–0.25
 *   read      0.20–0.35   read lane flows freely to the end
 *   preview   0.30–0.42   mutation lane reaches PREVIEW
 *   waiting   0.42–0.50   gate shown CLOSED, "waiting for human"
 *   human     0.50–0.65   human node appears OUTSIDE the agent lane; confirmation line draws down to the gate
 *   gateOpen  0.65–0.72   gate opens, "confirmed"
 *   execute   0.72–0.90   lane continues to EXECUTE
 * Horizontal 720×300; vertical = transpose.
 */
const W = 720;
const H = 300;
const S = {
  discord: { x: 60, y: 60 },
  agent: { x: 300, y: 60 },
  linear: { x: 600, y: 60 },
  laneStart: { x: 300, y: 170 },
  preview: { x: 380, y: 170 },
  gate: { x: 480, y: 170 },
  confirmed: { x: 570, y: 170 },
  execute: { x: 660, y: 170 },
  human: { x: 480, y: 112 },
  readStart: { x: 300, y: 250 },
  readEnd: { x: 660, y: 250 },
} as const;
const RANGES = {
  nodes: [0, 0.1], edges: [0.05, 0.2], memory: [0.15, 0.25], read: [0.2, 0.35], preview: [0.3, 0.42],
  waiting: [0.42, 0.5], human: [0.5, 0.65], gateOpen: [0.65, 0.72], execute: [0.72, 0.9],
} as const;

const stage = ([a, b]: readonly [number, number]) => ({ "--s": `clamp(0, (var(--p) - ${a}) / ${b - a}, 1)` }) as CSSProperties;
const T = (p: Point, v: boolean) => (v ? { x: p.y, y: p.x } : p);
const seg = (a: Point, b: Point, v: boolean) => {
  const s = T(a, v);
  const e = T(b, v);
  return `M ${s.x} ${s.y} L ${e.x} ${e.y}`;
};
const pct = (p: Point, v: boolean) => {
  const t = T(p, v);
  return { left: `${(t.x / (v ? H : W)) * 100}%`, top: `${(t.y / (v ? W : H)) * 100}%` };
};

function Orientation({ copy, vertical }: { copy: Copy; vertical: boolean }) {
  const v = vertical;
  const g = T(S.gate, v);
  return (
    <div className="clawdex-diagram__frame" data-orientation={v ? "vertical" : "horizontal"}>
      <svg viewBox={v ? `0 0 ${H} ${W}` : `0 0 ${W} ${H}`} aria-hidden="true">
        {[S.discord, S.linear].map((p, i) => (
          <g key={i} data-node="" style={stage(RANGES.nodes)}>
            <circle cx={T(p, v).x} cy={T(p, v).y} r={6} className="clawdex-diagram__endpoint" />
          </g>
        ))}
        <g data-node="" style={stage(RANGES.nodes)}>
          <circle cx={T(S.agent, v).x} cy={T(S.agent, v).y} r={10} className="clawdex-diagram__agent" />
        </g>
        <path d={seg(S.discord, S.agent, v)} pathLength={1} data-edge="" style={stage(RANGES.edges)} />
        <path d={seg(S.agent, S.linear, v)} pathLength={1} data-edge="" style={stage(RANGES.edges)} />
        <path d={seg(S.agent, S.readStart, v)} pathLength={1} data-edge="" style={stage(RANGES.read)} />
        <path d={seg(S.readStart, S.readEnd, v)} pathLength={1} data-edge="" className="clawdex-diagram__read" style={stage(RANGES.read)} />
        <path d={seg(S.agent, S.laneStart, v)} pathLength={1} data-edge="" style={stage(RANGES.preview)} />
        <path d={seg(S.laneStart, S.gate, v)} pathLength={1} data-edge="" className="clawdex-diagram__mutation" style={stage(RANGES.preview)} />
        <path d={seg(S.gate, S.execute, v)} pathLength={1} data-edge="" className="clawdex-diagram__mutation" style={stage(RANGES.execute)} />
        <g data-node="" data-human="" style={stage(RANGES.human)}>
          <circle cx={T(S.human, v).x} cy={T(S.human, v).y} r={7} className="clawdex-diagram__human" />
        </g>
        <path d={seg(S.human, S.gate, v)} pathLength={1} data-edge="" data-human-line="" className="clawdex-diagram__human-line" style={stage(RANGES.human)} />
        <g data-gate="" style={{ ...stage(RANGES.gateOpen), "--vertical": v ? 1 : 0 } as CSSProperties}>
          <rect data-gate-bar="a" x={g.x - (v ? 12 : 3)} y={g.y - (v ? 3 : 12)} width={v ? 10 : 6} height={v ? 6 : 10} />
          <rect data-gate-bar="b" x={g.x + (v ? 2 : -3)} y={g.y + (v ? -3 : 2)} width={v ? 10 : 6} height={v ? 6 : 10} />
        </g>
      </svg>
      <ul className="diagram-labels" aria-hidden="true">
        <li lang="en" style={{ ...pct({ x: S.discord.x, y: S.discord.y - 22 }, v), ...stage(RANGES.nodes) }}>Discord</li>
        <li style={{ ...pct({ x: S.agent.x, y: S.agent.y - 24 }, v), ...stage(RANGES.nodes) }}>{copy.agent}</li>
        <li lang="en" style={{ ...pct({ x: S.linear.x, y: S.linear.y - 22 }, v), ...stage(RANGES.nodes) }}>Linear · GraphQL</li>
        <li className="clawdex-diagram__memory" style={{ ...pct({ x: S.agent.x, y: S.agent.y + 26 }, v), ...stage(RANGES.memory) }}>{copy.memory}</li>
        <li style={{ ...pct({ x: S.readStart.x + 44, y: S.readStart.y - 14 }, v), ...stage(RANGES.read) }}>{copy.read}</li>
        <li style={{ ...pct({ x: S.readEnd.x, y: S.readEnd.y - 14 }, v), ...stage(RANGES.read) }}>{copy.free}</li>
        <li style={{ ...pct({ x: S.laneStart.x + 40, y: S.laneStart.y - 14 }, v), ...stage(RANGES.preview) }}>{copy.mutation}</li>
        <li data-human-label="" style={{ ...pct({ x: S.human.x + 34, y: S.human.y }, v), ...stage(RANGES.human) }}>{copy.human}</li>
        <li data-state="preview" style={{ ...pct({ x: S.preview.x, y: S.preview.y + 22 }, v), ...stage(RANGES.preview) }}>{copy.states.preview}</li>
        <li data-state="waiting" style={{ ...pct({ x: S.gate.x, y: S.gate.y + 22 }, v), ...stage(RANGES.waiting) }}>{copy.states.waiting}</li>
        <li data-state="confirmed" style={{ ...pct({ x: S.confirmed.x, y: S.confirmed.y + 38 }, v), ...stage(RANGES.gateOpen) }}>{copy.states.confirmed}</li>
        <li data-state="execute" style={{ ...pct({ x: S.execute.x, y: S.execute.y + 22 }, v), ...stage(RANGES.execute) }}>{copy.states.execute}</li>
      </ul>
    </div>
  );
}

export function ClawdexDiagram({ copy }: { copy: Copy }) {
  return (
    <DiagramFigure caption={copy.caption} className="clawdex-diagram">
      <Orientation copy={copy} vertical={false} />
      <Orientation copy={copy} vertical />
    </DiagramFigure>
  );
}
```

- [ ] **Step 2: CSS (append em `diagrams.css`)**
```css
/* ---------- ClawDex ---------- */
.clawdex-diagram { --diagram-duration: 2400ms; }
.clawdex-diagram__frame { position: relative; }
.clawdex-diagram [data-orientation="vertical"] { max-width: 15rem; margin-inline: auto; }
.clawdex-diagram__endpoint { fill: var(--background); stroke: var(--foreground); stroke-width: 1.5; }
.clawdex-diagram__agent { fill: var(--pillar-ai); }
.clawdex-diagram__read { stroke: var(--foreground) !important; }
.clawdex-diagram__mutation { stroke: var(--pillar-ai) !important; }
.clawdex-diagram__human { fill: var(--background); stroke: var(--foreground); stroke-width: 2; }
.clawdex-diagram__human-line { stroke: var(--foreground) !important; stroke-width: 1.5 !important; }
.clawdex-diagram__memory { color: var(--muted-foreground) !important; text-transform: none !important; letter-spacing: 0.04em !important; }
.clawdex-diagram [data-gate] rect { fill: var(--pillar-ai); }
/* Gate opens only with its own stage (which starts after the human stage ends). */
.clawdex-diagram [data-gate-bar="a"] {
  translate: calc(var(--s, 1) * -8px * var(--vertical)) calc(var(--s, 1) * -8px * (1 - var(--vertical)));
}
.clawdex-diagram [data-gate-bar="b"] {
  translate: calc(var(--s, 1) * 8px * var(--vertical)) calc(var(--s, 1) * 8px * (1 - var(--vertical)));
}
.clawdex-diagram [data-state="waiting"] { color: var(--pillar-ai) !important; }
```

### Task 6.4: Composição da seção e Labs

**Files:** Modify `src/components/sections/projects-section.tsx`, `src/components/cards/project-card.tsx`, `src/styles/sections.css`

- [ ] **Step 1: Diagramas nos cards** — em `SelectedProjectCard`, após o bloco de título/summary:
```tsx
        {project.key === "devbox" && project.commands ? (
          <DevboxDiagram commands={project.commands} copy={diagrams.devbox} />
        ) : null}
        {project.key === "clawdex" ? <ClawdexDiagram copy={diagrams.clawdex} /> : null}
```
A prop `labels` do card passa a ser acompanhada de `diagrams: SiteContent["projects"]["diagrams"]`. Remover o gradiente de tom (`toneMap` e o div absoluto) — o accent agora vem do diagrama/pillar; remover `mesh-border` de `featured`.

- [ ] **Step 2: `projects-section.tsx`** — composição explícita:

```tsx
  const byKey = Object.fromEntries(selected.map((p) => [p.key, p]));
  const interlude = [byKey.spark, byKey.pdfTranscribe];
```
```tsx
        <div className="projects-flow">
          <Reveal className="projects-flow__feature">
            <SelectedProjectCard project={byKey.devbox} labels={labels} diagrams={content.projects.diagrams} />
          </Reveal>
          <div className="projects-flow__interlude">
            {interlude.map((project, index) => (
              <Reveal key={project.key} index={index} className="h-full">
                <SelectedProjectCard project={project} labels={labels} diagrams={content.projects.diagrams} />
              </Reveal>
            ))}
          </div>
          <Reveal className="projects-flow__feature">
            <SelectedProjectCard project={byKey.clawdex} labels={labels} diagrams={content.projects.diagrams} />
          </Reveal>
        </div>
```

- [ ] **Step 3: Labs como lista** — substituir o `<ul className="grid …">` de labs por:
```tsx
          <ul className="labs-list">
            {labs.map((project, index) => (
              <Reveal as="li" key={project.name} index={index}>
                <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="labs-list__row">
                  <span className="labs-list__name">{project.name}</span>
                  <span className="labs-list__desc">{project.description}</span>
                  <span className="labs-list__link">{labels.github} ↗</span>
                </a>
              </Reveal>
            ))}
          </ul>
```
e remover `LabProjectCard` de `project-card.tsx` (sem outros usos — conferir com `grep -rn LabProjectCard src`).

- [ ] **Step 4: CSS (append em `sections.css`)**
```css
/* ---------- Projects rhythm: intensity → calm → intensity ---------- */
.projects-flow { display: grid; gap: 1.5rem; }
.projects-flow__interlude { display: grid; gap: 1.25rem; }
@media (min-width: 1024px) {
  .projects-flow { gap: 0; }
  .projects-flow__interlude {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
    padding-block: 6rem; /* G7: physical breathing room between the two L3 diagrams */
  }
}
.projects-flow__interlude .surface-card { box-shadow: none; backdrop-filter: none; }

/* ---------- Labs ---------- */
.labs-list { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--border); }
.labs-list li { border-bottom: 1px solid var(--border); }
.labs-list__row { display: grid; gap: 0.25rem; min-height: 44px; padding: 1rem 0.25rem; }
@media (min-width: 768px) {
  .labs-list__row { grid-template-columns: 12rem 1fr auto; align-items: baseline; gap: 1.5rem; }
}
.labs-list__name { font-weight: 600; color: var(--foreground); }
.labs-list__desc { font-size: 0.875rem; color: var(--muted-foreground); }
.labs-list__link { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted-foreground); }
.labs-list__row:is(:hover, :focus-visible) .labs-list__link { color: var(--foreground); }
.labs-list__row:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
```

### Task 6.5: E2E de projetos

**Files:** Create `tests/e2e/projects.spec.ts`

- [ ] **Step 1**

```ts
import { expect, test } from "@playwright/test";

const setP = (page: import("@playwright/test").Page, selector: string, p: number) =>
  page.locator(`${selector} .diagram-canvas`).evaluate((el, value) => (el as HTMLElement).style.setProperty("--p", String(value)), p);

const gateOffset = (page: import("@playwright/test").Page) =>
  page.locator('.clawdex-diagram [data-orientation="horizontal"] [data-gate-bar="a"]').evaluate((el) => getComputedStyle(el).translate);

const humanLineOffset = (page: import("@playwright/test").Page) =>
  page.locator('.clawdex-diagram [data-orientation="horizontal"] [data-human-line]').evaluate((el) => Number(getComputedStyle(el).strokeDashoffset));

test.use({ viewport: { width: 1440, height: 900 } });

test("ClawDex: ordem semântica dos estados e confirmação humana explícita no DOM", async ({ page }) => {
  await page.goto("/");
  const frame = page.locator('.clawdex-diagram [data-orientation="horizontal"]');
  const states = await frame.locator("[data-state]").evaluateAll((els) => els.map((el) => el.getAttribute("data-state")));
  expect(states).toEqual(["preview", "waiting", "confirmed", "execute"]);
  await expect(frame.locator("[data-human]")).toHaveCount(1);
  await expect(frame.locator("[data-human-label]")).toHaveText(/humano|human/);
  await expect(page.locator(".clawdex-diagram figcaption")).toContainText(/confirmação humana|human confirmation/);
});

test("ClawDex: o portão só abre depois que a confirmação humana chega", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".clawdex-diagram").scrollIntoViewIfNeeded();
  // Desktop + full motion ⇒ [data-scrub] is present ⇒ no --p transition; an inline --p on the canvas
  // overrides the value inherited from ScrollProgress, so each assertion reads a settled state.
  await expect(page.locator(".clawdex-diagram .diagram-scrub")).toHaveAttribute("data-scrub", "");
  for (const p of [0.45, 0.55, 0.64]) {
    await setP(page, ".clawdex-diagram", p);
    expect(await gateOffset(page), `portão em --p=${p}`).toMatch(/^(none|0px( 0px)?)$/);
  }
  await setP(page, ".clawdex-diagram", 0.65);
  expect(await humanLineOffset(page)).toBe(0);
  await setP(page, ".clawdex-diagram", 0.72);
  expect(await gateOffset(page)).not.toMatch(/^(none|0px( 0px)?)$/);
});

test("DevBox: comandos reais e fronteira de produção, sem cruzamento", async ({ page }) => {
  await page.goto("/");
  const frame = page.locator('.devbox-diagram [data-orientation="horizontal"]');
  await expect(frame.locator(".diagram-labels li").first()).toHaveText("inspect");
  await expect(frame.locator(".devbox-diagram__boundary-label")).toHaveText(/produção|production/);
  const railEnd = await frame.locator(".devbox-diagram__rail").evaluate((el) => (el as SVGPathElement).getBBox().x + (el as SVGPathElement).getBBox().width);
  expect(railEnd).toBeLessThan(570);
});

test("respiro físico ≥ 1 viewport entre os diagramas DevBox e ClawDex (desktop)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const gap = await page.evaluate(() => {
    const a = document.querySelector(".devbox-diagram")!.getBoundingClientRect();
    const b = document.querySelector(".clawdex-diagram")!.getBoundingClientRect();
    return b.top - a.bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(900);
});

test("labs: lista com links e alvo ≥ 44px", async ({ page }) => {
  await page.goto("/");
  const rows = page.locator(".labs-list__row");
  await expect(rows).toHaveCount(4);
  for (const row of await rows.all()) expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});
```

- [ ] **Step 2: Validação + medição + G4/G7 + commit**

```bash
npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check
# Protocolo de medição (mesmos comandos da Task 2.11 Step 1), saída em docs/superpowers/baselines/e6/
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e6
BASELINE_STAGE=e6 pnpm test:baseline
```
Se o teste de respiro falhar, aumentar `padding-block` de `.projects-flow__interlude` (é o único ajuste permitido). Apresentar capturas de DevBox e ClawDex em `--p` 0.3/0.6/1 e o scroll da seção (G4, G7). Após aprovação:
```bash
git add src tests docs/superpowers/baselines/e6
git commit -m "feat(projects): devbox and clawdex diagrams with paced project composition"
```

**Performance gate E6:** JS ≤ E0 + 5 KB; CSS ≤ E0 + 8 KB; main thread ≤ E0 × 1.1; CLS ≤ 0.05.
**Critérios de aceite E6:** ordem ClawDex e portão humano testados; DevBox sem terminal fake e sem cruzar a fronteira; respiro ≥ 1 viewport; Labs em lista; G4/G7 aprovados.

---

## E7 — Como penso, Sobre, Comunidade, CTA, footer

**Objetivo:** Seções calmas (L1) e o fechamento do ciclo no CTA (L2).

**Dependências:** E1 (E4 para consistência visual de traço, não de código).

**Arquivos:** novos — `src/components/diagrams/cycle-arc.tsx`, `tests/e2e/closing.spec.ts`. Alterados — `src/components/sections/{thinking-section,about-section,beyond-code-section,final-cta-section}.tsx`, `src/components/cards/beyond-code-card.tsx`, `src/components/layout/site-footer.tsx` (somente se necessário), `src/styles/sections.css`. **Não tocar:** conteúdo textual do i18n dessas seções.

### Task 7.1: Como penso — lista editorial com heading sticky

**Files:** Modify `src/components/sections/thinking-section.tsx`, `src/styles/sections.css`

- [ ] **Step 1: Reescrever o retorno**

```tsx
    <SectionWrapper id="como-penso">
      <div className="thinking">
        <div className="thinking__heading">
          <Reveal>
            <SectionHeading {...content.sections.thinking} />
          </Reveal>
        </div>
        <ol className="thinking__list">
          {items.map((item, index) => (
            <Reveal as="li" key={item.title} index={index % 3} className={item.studying ? "is-studying" : undefined}>
              <span className="thinking__index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className="thinking__body">
                <h3 className="text-lg font-semibold tracking-tight text-balance text-foreground sm:text-xl">{item.title}</h3>
                {item.studying ? <span className="thinking__studying">{labels.studying}</span> : null}
                <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                <p className="thinking__evidence">
                  <span>{labels.evidence}</span> {item.evidence}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </SectionWrapper>
```
Remover imports de `Badge`, `Card`, `CardContent`, `cn` se não usados.

- [ ] **Step 2: CSS (append)**
```css
/* ---------- Thinking (editorial list) ---------- */
.thinking { display: grid; gap: 2.5rem; }
@media (min-width: 1024px) {
  .thinking { grid-template-columns: 0.8fr 1.2fr; gap: 4rem; }
  .thinking__heading > * { position: sticky; top: 8rem; }
}
.thinking__list { margin: 0; padding: 0; list-style: none; }
.thinking__list > li { position: relative; display: grid; grid-template-columns: 3.5rem 1fr; gap: 1rem; padding-block: 1.5rem; }
.thinking__list > li::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: var(--border);
  transform-origin: left;
}
.thinking__list > li.is-studying::before { background: repeating-linear-gradient(90deg, var(--border) 0 6px, transparent 6px 12px); }
.thinking__index { font-family: var(--font-mono); font-size: 1.75rem; line-height: 1; color: var(--muted-foreground); }
.thinking__body { display: grid; gap: 0.5rem; }
.thinking__studying { justify-self: start; font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted-foreground); border: 1px dashed var(--border); border-radius: 999px; padding: 0.2rem 0.6rem; }
.thinking__evidence { font-size: 0.875rem; color: var(--foreground); }
.thinking__evidence > span { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted-foreground); margin-right: 0.35rem; }
html[data-js][data-motion="full"] .thinking__list > li[data-reveal="pending"]::before { scale: 0 1; }
html[data-js][data-motion="full"] .thinking__list > li[data-reveal="in"]::before { transition: scale var(--motion-draw) var(--ease-out); }
```

### Task 7.2: Sobre — ficha técnica

**Files:** Modify `src/components/sections/about-section.tsx`, `src/styles/sections.css`

- [ ] **Step 1:** substituir o `<Card>` da coluna direita por:
```tsx
        <Reveal index={1} className="about-aside">
          <p className="display-title text-2xl leading-[1.35] text-foreground sm:text-3xl">“{about.quote}”</p>
          <div className="about-spec">
            <p className="about-spec__title">{about.factsTitle}</p>
            <dl>
              {about.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
```
- [ ] **Step 2: CSS (append)**
```css
/* ---------- About spec sheet ---------- */
.about-aside { display: grid; gap: 2rem; align-content: start; }
.about-spec__title { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted-foreground); margin-bottom: 0.5rem; }
.about-spec dl { margin: 0; border-top: 1px solid var(--border); }
.about-spec dl > div { display: grid; gap: 0.25rem; padding-block: 0.75rem; border-bottom: 1px solid var(--border); }
@media (min-width: 640px) { .about-spec dl > div { grid-template-columns: 9rem 1fr; gap: 1rem; } }
.about-spec dt { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted-foreground); }
.about-spec dd { margin: 0; font-size: 0.875rem; line-height: 1.6; color: var(--foreground); }
```

### Task 7.3: Comunidade — nó "atual"

**Files:** Modify `src/components/cards/beyond-code-card.tsx`, `src/components/sections/beyond-code-section.tsx`, `src/styles/sections.css`

- [ ] **Step 1:** `BeyondCodeCard` ganha prop `current?: boolean`; quando true, antes do `period`: `<span className="community-current" aria-hidden="true" />`. Em `beyond-code-section.tsx`, passar `current` para DevParaná (período "– atual"/"– present" é real). Trocar `{item.role} · {item.period}` por `{item.role} · <span className="font-mono text-[11px] tracking-[0.12em]">{item.period}</span>`.
- [ ] **Step 2: CSS (append)**
```css
.community-current { display: inline-block; inline-size: 7px; block-size: 7px; border-radius: 50%; background: var(--accent); margin-right: 0.4rem; vertical-align: middle; }
```

### Task 7.4: CTA — arco evolução → ideia

**Files:** Create `src/components/diagrams/cycle-arc.tsx`; Modify `src/components/sections/final-cta-section.tsx`, `src/styles/sections.css`

- [ ] **Step 1: `cycle-arc.tsx`**

```tsx
import { arcPath, closurePath, GEOMETRY } from "@/components/hero/instrument-geometry";

/** The only direct echo of the dial: the evolve → idea closure. Decorative (aria-hidden). */
export function CycleArc() {
  const { viewBox: V, radius: R } = GEOMETRY;
  return (
    <svg className="cycle-arc" viewBox={`${V / 2} 0 ${V / 2} ${V / 2}`} aria-hidden="true" data-reveal="">
      <path d={arcPath(R.phase, 300, 358)} pathLength={1} />
      <path d={closurePath()} pathLength={1} />
    </svg>
  );
}
```

- [ ] **Step 2: `final-cta-section.tsx`** — remover o bloco `aria-hidden` de glows (`blur-3xl` cyan/teal) e as classes de hover com sombra/gradiente cyan no container e no `<h2>`/`<span>` (manter `hover:-translate-y-1` só para `motion-safe`). Inserir `<CycleArc />` no canto superior direito do container (`absolute right-6 top-6 w-24 sm:w-32`).

- [ ] **Step 3: CSS (append)**
```css
.cycle-arc path { fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-dasharray: 1; stroke-dashoffset: 0; }
html[data-js][data-motion="full"] .cycle-arc[data-reveal="pending"] path { stroke-dashoffset: 1; }
html[data-js][data-motion="full"] .cycle-arc[data-reveal="in"] path { transition: stroke-dashoffset var(--motion-draw) var(--ease-out); }
html[data-js][data-motion="full"] .cycle-arc[data-reveal="in"] path + path { transition-delay: 600ms; }
@media (forced-colors: active) { .cycle-arc path { stroke: CanvasText; } }
```

### Task 7.5: Footer e E2E de fechamento

**Files:** Create `tests/e2e/closing.spec.ts`; Modify `src/components/layout/site-footer.tsx` só se o axe/overflow exigir

- [ ] **Step 1: Footer** — manter como está (já tem hairline `border-t`); nenhuma mudança a menos que um teste aponte.

- [ ] **Step 2: `closing.spec.ts`**

```ts
import { expect, test } from "@playwright/test";

test("Como penso: lista ordenada 01–06 e heading sticky no desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".thinking__list > li")).toHaveCount(6);
  await expect(page.locator(".thinking__heading > *")).toHaveCSS("position", "sticky");
});

test("Sobre: ficha técnica como <dl> com 4 dados reais", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".about-spec dt")).toHaveCount(4);
});

test("CTA: arco decorativo fora da árvore e sem glow", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#contato .cycle-arc")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#contato .blur-3xl")).toHaveCount(0);
});
```

- [ ] **Step 3: Validação + G9 + commit**

Run: `npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check && BASELINE_STAGE=e7 pnpm test:baseline`
Apresentar capturas (G9). Após aprovação:
```bash
git add src tests docs/superpowers/baselines/e7
git commit -m "feat(sections): editorial thinking, about spec sheet and cycle closing cta"
```

**Critérios de aceite E7:** testes verdes; seções calmas sem accent fora de contexto; G9 aprovado.

---

## E8 — QA completo, orçamentos e relatório

**Objetivo:** Provar a Fase 2: suíte completa, checklist manual, `forced-colors`, axe sem allowlist, comparação final E0 × E8 com veredito por métrica.

**Dependências:** E0–E7.

**Arquivos:** novos — `tests/e2e/forced-colors.spec.ts`, `docs/superpowers/baselines/e8/{README.md,page-weight.json,summary.json,manual-checklist.md,screens/}`. Alterados — `tests/e2e/axe-baseline.json` (deve ficar `[]`), CSS pontual apontado pelos testes. **Não tocar:** escopo funcional (nenhuma feature nova).

### Task 8.1: Forced colors

**Files:** Create `tests/e2e/forced-colors.spec.ts`

- [ ] **Step 1**

```ts
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("alto contraste: instrumento e diagramas continuam visíveis", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/");
  for (const selector of ["[data-phase]", ".atlas-diagram [data-edge]", ".devbox-diagram [data-edge]", ".clawdex-diagram [data-edge]"]) {
    const stroke = await page.locator(selector).first().evaluate((el) => getComputedStyle(el).stroke);
    expect(stroke, selector).not.toMatch(/none|transparent|rgba\(0, 0, 0, 0\)/);
  }
  await page.screenshot({ path: "docs/superpowers/baselines/e8/screens/forced-colors-1440.jpg", fullPage: true, type: "jpeg", quality: 70 });
});
```

### Task 8.2: Axe sem allowlist e anotações zeradas

- [ ] **Step 1:** esvaziar `tests/e2e/axe-baseline.json` (`[]`) e rodar `pnpm test:e2e --grep axe`. Corrigir qualquer critical/serious **no componente**; registrar cada correção no README da E8.
- [ ] **Step 2:** `grep -rn "EXPECTED-FAIL" tests/e2e` → deve retornar vazio. Qualquer anotação restante = item não entregue; corrigir ou reportar como bloqueio ao usuário.

### Task 8.3: Checklist manual (spec §5.8) — `docs/superpowers/baselines/e8/manual-checklist.md`

- [ ] **Step 1:** registrar ✅/❌ + observação para: teclado do início ao fim; NVDA + Chrome (figcaptions do Hero e diagramas, tabela da matriz, toggle `aria-pressed`, `aria-current`); reduced motion ligado e trocado com a página aberta; JS desabilitado; zoom 200%; 320px; celular deitado; alto contraste do Windows; contraste medido nos dois temas; revisão "label com referente real" item a item (Hero, mapa, provas, Atlas, matriz, DevBox, ClawDex, CTA).

### Task 8.4: Medição final, relatório e commit

- [ ] **Step 1: Medir**

```bash
pnpm build
pnpm start --port 3100   # background
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e8/static-bundle.json
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e8/page-weight.json
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e8/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e8/raw docs/superpowers/baselines/e8/summary.json
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e8
BASELINE_STAGE=e8 pnpm test:baseline
```
Expected: exit 0 (nenhum orçamento violado).

- [ ] **Step 2: `docs/superpowers/baselines/e8/README.md`** — seções: tabela do compare E0×E8 com veredito (melhorou/manteve/piorou) por métrica; testes (contagem unit/E2E, zero `test.fail`, zero allowlist axe); critérios de aceite §9 da spec item a item com evidência (arquivo/teste); decisões G1–G9 com data e resultado; pendências fora de escopo (G6 UniScale).

- [ ] **Step 3: Validação final + commit**

```bash
npx tsc --noEmit && pnpm lint && pnpm test:unit && pnpm build && pnpm test:e2e && git diff --check && git status --short
git add tests docs/superpowers/baselines/e8 src
git commit -m "test: phase 2 qa, budgets and e0 vs e8 report"
```

**Performance gate E8 (final):** todas as linhas do compare com orçamento "ok".
**Critérios de aceite E8 / Fase 2:** spec §9 integralmente atendida com evidência; working tree limpo; sem push.

---

## 8. Self-review (executado)

**Cobertura da spec:**
- §1 (direção de arte) → E1b (tokens, glow), E2–E7 (vocabulário). §1.3 tipografia → mono 11px nas CSS de cada etapa; Fraunces restrita (About/learning já usam `.display-title`).
- §2 (motion system) → Task 1.4 (tokens/Reveal), 2.9 (intro/ambiente), 4.2 (`--p`); reduced/política → 1.1–1.6; mobile → 2.8/2.9, 4.2.
- §3 (Hero) → E2a (estrutura, estado estático, a11y estrutural: 2.1–2.6) + E2b (motion: 2.7–2.10) + GATE HERO (2.11); §3.10 toggle (2.7, 2.9, 2.10); §3.12 a11y (2.3, 2.6).
- §4 por seção → 4.1 provas (3.4), 4.2 mapa (3.1–3.3), 4.3 Atlas (E4), 4.4 capacidades (E5), 4.5–4.8 projetos (E6), 4.9–4.12 (E7), 4.13 header (3.5), 4.14 footer (7.5).
- §5 → overflow (0.3/1.9/2.6), labels interativas (2.3 chips + teste de texto 200% em 2.6, 3.3 barras ≥44px, 5.2 cabeçalhos), representação única (2.3, 4.2, 5.2), skip link/scroll-padding (1.9), contraste (1.8 + axe), forced colors (2.3, 4.2, 5.2, 7.4, 8.1).
- §6 → 6.1–6.17 mapeados nas tasks; 6.12–6.14 nos gates de performance; 6.15 (2.3 `sizes`, 2.4 formats/png); 6.17 correções (1.4, 1.9, 2.5).
- §8 testes → E0 + cada etapa; asserções de reduced motion testam o **contrato do sistema** via `runningSystemAnimations(scope)`, nunca `document.getAnimations()` global; §9 aceite → E8.
- Protocolo de medição e política de expected failures → seção E0 (valem para todas as etapas).

**Placeholders:** nenhum "TBD/TODO". Os únicos pontos dependentes de execução (lista de overflow do E0, regras axe pré-existentes) têm instrução determinística de como tratar.

**Consistência de nomes:** `motionBootstrapScript`, `resolveMotionPolicy`, `parseStoredAmbient`, `useMotionPolicy`, `observeOnce`, `isInViewport`, `GEOMETRY/PHASES/PILLARS/polar/arcPath/closurePath/toPercent/buildTicks`, `CAREER/monthIndex/currentYearMonth/packLanes/formatPeriod`, `CAPABILITIES/SOURCES/EVIDENCE/SOURCE_ORDER/hasEvidence`, `DiagramFigure/ScrollProgress`, `--p/--s/--exit/--exit-rotate/--px/--py`, `data-reveal` (`""|instant|pending|in`), `data-intro` (`pending|play`), `data-offscreen`, `data-scrub`, `data-bleed` — usados de forma idêntica em todas as tasks.

**Review Focus:** as 5 linhas têm teste na task dona (1.1/1.6 storage; 1.6 locale switch, deep link, print; 2.6 e 4.4 resize).
