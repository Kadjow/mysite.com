# Baseline E0 — estado do site antes da Fase 2

Medido em 2026-10-04 (UTC-3), contra o build de produção do runtime de `47e14c2`
(HEAD `6c1bac3` = apenas commits documentais sobre `47e14c2`; `git diff --stat 47e14c2 -- src` vazio).

## Estado

| Item | Valor |
|---|---|
| Branch | `feat/site-motion-system` |
| HEAD medido | `6c1bac3137a12d6543c054023ffb94dad82651fa` |
| Últimos commits | `6c1bac3` docs: add motion system implementation plan · `47e14c2` docs: define motion system design for portfolio · `fa67425` feat: atualiza posicionamento e conteúdo do portfólio |
| `git status --short` | vazio (antes e depois do build) |
| `git diff --stat 47e14c2 -- src` | vazio |
| Remote | nenhum configurado; nenhum push |

## Ambiente

| Item | Valor |
|---|---|
| SO | Microsoft Windows 11 Home 10.0.26200 |
| CPU | 12th Gen Intel(R) Core(TM) i5-12450H (12 threads lógicas) |
| RAM | 31,7 GB |
| Energia | na tomada (`Win32_Battery.BatteryStatus = 2`) |
| Node | v24.21.0 |
| pnpm (projeto, `packageManager`) | 10.30.3 |
| pnpm (executor do `pnpm dlx`) | 12.4.2 (global) |
| Chrome do sistema | 154.0.8037.58 (`hostUserAgent`: `HeadlessChrome/154.0.0.0`) |
| Lighthouse | 12.8.2 (resolvido de `lighthouse@12`) |
| `benchmarkIndex` (mediana) | 2273.5 (runs: 2048 · 2422 · 2273.5) |

## Build

| Item | Valor |
|---|---|
| Comando | `pnpm build` (Next.js 16.2.4, Turbopack) |
| Resultado | OK — compilado em 12.0s; rotas `/` e `/_not-found` dinâmicas (ƒ) |
| `BUILD_ID` | **`HM5nbONokAKQH3TZsTgOQ`** |
| Servidor | `pnpm start --port 3100` (produção) — mesmo processo para toda a E0 |

Todo número desta pasta foi medido contra este `BUILD_ID`. Não houve rebuild durante a E0.

## Bundle estático

Soma de `.next/static/**/*.{js,css}` (`static-bundle.json`):

| Tipo | Arquivos | Raw (bytes) | gzip -9 (bytes) |
|---|---|---|---|
| JS | 13 | 808 248 | 245 132 |
| CSS | 2 | 105 581 | 17 207 |

## Lighthouse

`pnpm dlx lighthouse@12`, preset mobile padrão (Moto G Power, throttling simulado), categorias performance + accessibility, `--chrome-flags="--headless=new"`. 3 runs, mediana (`summary.json`; JSONs brutos em `raw/`, fora do git).

| Métrica | Run 1 | Run 2 | Run 3 | **Mediana** |
|---|---|---|---|---|
| Performance score | 0.78 | 0.89 | 0.86 | **0.86** |
| Accessibility score | 1 | 1 | 1 | **1** |
| LCP (ms) | 4246 | 3747 | 3887 | **3886.6** |
| FCP (ms) | 1696 | 1515 | 1596 | 1596 |
| CLS | 0 | 0 | 0 | **0** |
| TBT (ms) | 218 | 63.5 | 127.5 | **127.5** |
| Speed Index (ms) | 4838 | 1900 | 2372 | 2372 |
| Main thread (ms) | — | — | — | 2392.7 |
| Bootup JS (ms) | — | — | — | 925.5 |

- Elemento LCP nos 3 runs: o `<h1>` do Hero.
- INP: não disponível em lab (Lighthouse navigation mode não mede INP); TBT é o proxy registrado.
- Run 1 foi o primeiro após o `pnpm dlx` baixar o Lighthouse (cold); maior variância. A mediana absorve.
- **Baseline fora do alvo:** LCP mediano 3886.6 ms > orçamento de 2000 ms (Global Constraints). O alvo continua valendo para a E8.

## Protocolo (valores resolvidos)

| Item | Valor fixo |
|---|---|
| Runtime | produção: `pnpm build` + `pnpm start --port 3100`. Nunca `next dev`. |
| Máquina | esta máquina (acima), na tomada; "apps pesados fechados" não verificável pelo executor — `benchmarkIndex` é o controle |
| Lighthouse | `pnpm dlx lighthouse@12` → 12.8.2; mobile padrão; throttling `simulate`; performance + accessibility; `--chrome-flags="--headless=new"`; Chrome do sistema 154 |
| Runs | 3 por etapa; mediana de cada métrica |
| Peso de página | Playwright Chromium (versão abaixo), 390×844 e 1440×900, `waitUntil: "networkidle"`, soma de `encodedBodySize` |
| Bundle estático | soma gzip -9 de `.next/static/**/*.js` e `*.css` do build medido |
| Screenshots (protocolo) | Playwright Chromium, `reducedMotion: "reduce"`, full page, JPEG q70; pt-BR light 320/390/768/1024/1440, pt-BR dark 390/1440, en-US light 1440, en-US dark 390 |
| Screenshots (suplementar, só E0) | Playwright Chromium, `reducedMotion: "no-preference"`, **viewport-only** (altura 900), JPEG q70, 1 worker; pt-BR light/dark × 390/1440 |
| Playwright | `@playwright/test` 1.63.0 (Chromium 153.0.8010.12), `@axe-core/playwright` 4.13.0; `workers: 2` |
| Locale / tema | cookie `portfolio-locale`; `colorScheme` emulado |
| Paridade | `compare-baseline.mjs` avisa se Lighthouse, major do Chrome, major do Chromium (Playwright) ou `benchmarkIndex` (±20%) divergirem |

## Peso de página

`node scripts/measure-page-weight.mjs` (`page-weight.json`), soma de `encodedBodySize` (bytes transferidos, já comprimidos pelo `next start`), `waitUntil: "networkidle"`, sem scroll. `buildId` no JSON = `HM5nbONokAKQH3TZsTgOQ`.

| Recurso (bytes) | 390×844 | 1440×900 |
|---|---|---|
| JS | 205 633 | 205 633 |
| CSS | 17 345 | 17 345 |
| Fontes | 84 244 | 84 244 |
| Imagens | 111 736 | 111 736 |
| Nós DOM | 990 | 990 |

Mobile e desktop idênticos: a página não varia recursos por viewport no carregamento inicial.

Sanidade: `node scripts/compare-baseline.mjs …/e0 …/e0` → tudo "manteve", sem aviso de ambiente; **exit 1 esperado**: `LCP (ms) 3886.6 → VIOLADO` (baseline fora do alvo de 2000 ms, ver Lighthouse).

## Axe

`tests/e2e/axe.spec.ts`: pt-BR/en-US × light/dark × 390/1440 (8 combinações), tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, bloqueia critical/serious.

- Resultado: **8/8 verdes, zero violações critical/serious**. `axe-baseline.json` = `[]` (nenhuma regra pré-existente na allowlist).
- **Limitação:** a spec emula `reducedMotion: "reduce"`; neste build isso deixa o conteúdo de `<main>` em `opacity: 0` (bug abaixo), e o axe ignora elementos invisíveis em `color-contrast`. O verde da suíte **não cobre o contraste do conteúdo principal** na E0.
- Verificação pontual complementar (fora da suíte, não commitada): axe com `reducedMotion: "no-preference"`, pt-BR light e dark @ 1440, após rolar a página inteira (0 textos com opacidade efetiva < 0.05) → **0 violações** de qualquer impacto. Quando a E1a tornar o conteúdo visível sob `reduce`, a suíte passa a auditar o contraste real; espera-se continuar em zero.

## Overflow e breakpoints

`tests/e2e/overflow.spec.ts` (`findOverflow`, `reducedMotion: "reduce"`), Chromium e WebKit:

| Largura | pt-BR | en-US |
|---|---|---|
| 320 | **overflow** (EXPECTED-FAIL) | **overflow** (EXPECTED-FAIL) |
| 390 | ok | ok |
| 768 | ok | ok |
| 1024 | ok | ok |
| 1440 | ok | ok |

Elemento acusado em 320 (os dois locales, os dois engines): `header › div.flex.items-center.gap-2 [173..375 / 320]` — o grupo PT/EN + tema + menu ultrapassa a viewport em ~55 px. O documento não rola horizontalmente porque a raiz tem `overflow-x-clip`, que mascara o problema (o helper não aceita a raiz como ancestral de corte). Correção na E1b, no componente do header, nunca na raiz.

## Screenshots

### Protocolo — `screens/*.jpg` (`reducedMotion: "reduce"`, full page)

`pt-BR-light-{320,390,768,1024,1440}.jpg`, `pt-BR-dark-{390,1440}.jpg`, `en-US-light-1440.jpg`, `en-US-dark-390.jpg`.

> **Baseline do bug reduced-motion — EXPECTED-FAIL[E0→E1a].**
> Os 9 arquivos saem **em branco**: só header, fundo e footer aparecem; todo o conteúdo de `<main>` está em `opacity: 0`. Isto **não é erro de captura**: é a evidência visual do bug de reduced motion (seção abaixo). Foram mantidos de propósito e não devem ser substituídos por capturas "corrigidas". A partir da E1a a mesma captura deve mostrar o conteúdo.
>
> Proveniência: durante a validação, `pnpm test:e2e` ainda incluía o project `baseline` e recapturou os 9 arquivos (mesmo servidor, mesmo `BUILD_ID`). 7 saíram byte-idênticos; `pt-BR-light-1024.jpg` e `en-US-light-1440.jpg` diferiram em < 100 bytes e foram conferidos visualmente — continuam em branco, mesmo estado. As versões anteriores desses 2 não estavam versionadas. Os scripts foram corrigidos: `test:e2e` não roda mais `baseline`; `test:baseline` fixa `--workers=1`.

### Suplementar — `screens/no-preference/*.jpg` (`reducedMotion: "no-preference"`, viewport-only)

`pt-BR-light-390.jpg`, `pt-BR-dark-390.jpg`, `pt-BR-light-1440.jpg`, `pt-BR-dark-1440.jpg`.

Referência visual do layout atual acima da dobra (header + Hero), com animações de entrada concluídas (espera de 1,5 s). Viewport-only (sem `fullPage`), 1 worker, sequencial, mesmo `BUILD_ID`. As 4 capturas concluíram sem travar (~2,5 s cada). Servem só como referência visual — não fazem parte do protocolo e não são comparadas por pixel. Não cobrem o conteúdo abaixo da dobra.

## Workers do Playwright

`playwright.config.ts` fixa `workers: 2`. O padrão do Playwright (metade dos núcleos lógicos = 6 nesta máquina) saturava a máquina e o único processo `next start`, gerando timeouts aleatórios. Com 2 workers a suíte fica estável. `test:baseline` roda com `--workers=1` (capturas sequenciais, carga mínima).

Projects: `chromium` (tudo exceto `@baseline`), `webkit-smoke` (só `@smoke`), `baseline` (só `@baseline`). `pnpm test:e2e` roda apenas `chromium` + `webkit-smoke`; capturas só via `pnpm test:baseline`.

## Expected failures

Política: `test.fail(cond, "EXPECTED-FAIL[E0→<etapa>]: <motivo>")`. A suíte fica verde; quando a etapa dona corrigir, o teste "passa inesperadamente" e obriga a remover a anotação. `grep -rn "EXPECTED-FAIL" tests/e2e` deve coincidir com esta tabela.

| Teste | Projects | Motivo | Etapa |
|---|---|---|---|
| `nojs.spec.ts` › sem JavaScript › todo texto essencial fica visível | chromium, webkit-smoke | Reveal com framer renderiza `opacity:0` no SSR; sem JS nunca aparece | **E1a** |
| `nojs.spec.ts` › bundle bloqueado não esconde conteúdo | chromium, webkit-smoke | Reveal depende de hidratação; chunks bloqueados = conteúdo escondido | **E1a** |
| `nojs.spec.ts` › reduced motion não esconde conteúdo | chromium, webkit-smoke | Com `prefers-reduced-motion: reduce` o conteúdo permanece invisível (bug novo, abaixo) | **E1a** |
| `keyboard.spec.ts` › primeiro Tab foca o skip link | chromium | Skip link inexistente | **E1b** |
| `keyboard.spec.ts` › foco nunca fica escondido sob o header sticky | chromium | `html` sem `scroll-padding-top` → foco termina sob o header sticky | **E1b** (causa auxiliar E1a: `scroll-smooth` incondicional) |
| `overflow.spec.ts` › sem overflow acidental {pt-BR,en-US} @ 320px | chromium, webkit-smoke | Header estoura 320 px, mascarado pelo `overflow-x-clip` da raiz | **E1b** |

Totais: 6 anotações no código (`grep`); 12 execuções `test.fail` por rodada (7 Chromium + 5 WebKit).

**Scroll smooth × reduced motion:** `src/app/globals.css:58` aplica `scroll-smooth` incondicional no `html`, ignorando `prefers-reduced-motion`. **Não há teste específico** para isso na E0; o problema aparece só como causa auxiliar no motivo do teste de foco (`keyboard.spec.ts`). Nenhum teste duplicado foi criado; a verificação dedicada pertence à E1a (política de motion).

## Bug novo: reduced motion esconde o conteúdo (E0→E1a)

Encontrado na E0 (não estava no plano original).

- **Sintoma:** com `prefers-reduced-motion: reduce`, todo o conteúdo envolvido por `Reveal` em `<main>` fica com `opacity: 0` — a página aparece em branco (só header, fundo e footer), em Chromium e WebKit, com JS habilitado e após `networkidle`.
- **Mecanismo:** o SSR emite o estado inicial do framer (`opacity: 0`); com `reduce` o cliente renderiza um `<div>` sem `style`, e a hidratação não remove o estilo inline vindo do servidor — o conteúdo nunca aparece.
- **Teste:** `nojs.spec.ts` › `@smoke reduced motion não esconde conteúdo` — `test.fail(true, "EXPECTED-FAIL[E0→E1a]: …")`; falha como esperado nos 2 engines.
- **Evidência visual:** os 9 screenshots em branco de `screens/*.jpg` (seção Screenshots).
- **Impacto na medição:** toda spec que emula `reduce` (axe, overflow, âncoras, teclado) roda com `<main>` invisível — geometria e DOM continuam medidos, mas o axe não avalia o contraste do conteúdo (ver Axe).
- **Correção:** E1a (Reveal CSS-driven). Não corrigido na E0.

## Como reproduzir

E0.1 (antes de instalar dependências):
```bash
git branch --show-current && git rev-parse HEAD && git log --oneline -3 && git status --short
node -v && pnpm -v
pnpm build && cat .next/BUILD_ID          # esperado: HM5nbONokAKQH3TZsTgOQ
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e0/static-bundle.json
pnpm start --port 3100                    # em background; mesmo processo para toda a E0
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e0/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e0/raw docs/superpowers/baselines/e0/summary.json
```

E0.2 (servidor acima no ar, **sem rebuild**, `cat .next/BUILD_ID` conferido antes):
```bash
pnpm install                              # devDependencies @playwright/test, @axe-core/playwright
pnpm exec playwright install chromium webkit
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e0/page-weight.json
pnpm test:e2e                             # chromium + webkit-smoke, workers: 2
pnpm test:baseline -g "@baseline (pt-BR|en-US)"   # 9 capturas de protocolo (reduce, full page), 1 worker
pnpm test:baseline -g "@supplementary"   # 4 capturas suplementares (no-preference, viewport-only), 1 worker
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e0   # exit 1 esperado (LCP)
```

## Validação final da E0

| Verificação | Resultado |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `pnpm lint` | exit 0 |
| `pnpm test:e2e` (`workers: 2`) | 50 passed, 12 expected failures, exit 0 (54 s) |
| axe (8 combinações, dentro da suíte) | 8/8, zero critical/serious |
| `git diff --check` | limpo |
| `git diff --stat 47e14c2 -- src` | vazio — E0 não altera runtime |
| `.next/BUILD_ID` | `HM5nbONokAKQH3TZsTgOQ`, mtime 2026-10-04 01:00:47 -0300 (inalterado: sem rebuild) |
| Servidor | mesmo processo `next start --port 3100` reaproveitado (saudável, 200, `BUILD_ID` servido no HTML) |
