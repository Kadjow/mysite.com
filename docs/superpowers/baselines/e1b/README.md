# Baseline E1b — tokens, skip link, scroll-padding, overflow

Mesmo protocolo da E0 (produção, porta 3100, Lighthouse@12 mobile ×3 mediana). `BUILD_ID` E1b: `gn2vkfgbVLLtD-EuKsg5z` (E1a: `vV_5DEHqdFhY3MYQF6Z70`; E0: `HM5nbONokAKQH3TZsTgOQ`). Lighthouse 12.8.2, Chromium 153 (Playwright), HeadlessChrome/154 (Lighthouse).

## Comandos
```bash
pnpm build && cat .next/BUILD_ID
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e1b/static-bundle.json
pnpm start --port 3100
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e1b/page-weight.json
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e1b/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e1b/raw docs/superpowers/baselines/e1b/summary.json
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e1b
BASELINE_STAGE=e1b pnpm test:baseline
```

## E0 × E1a × E1b
| Métrica | E0 | E1a | E1b | E1b − E1a | Orçamento (vs E0) |
|---|---|---|---|---|---|
| JS gz (bundle estático) | 245132 | 206977 | 207006 | +29 | ≤ +5 KB: ok (−38,1 KB) |
| CSS gz (bundle estático) | 17207 | 17519 | 17921 | +402 | ≤ +8 KB: ok (+714 B) |
| JS gz transferido | 205633 | 167368 | 167396 | +28 | — |
| CSS gz transferido | 17345 | 17658 | 18056 | +398 | — |
| DOM nodes | 990 | 990 | 991 | +1 (skip link) | — |
| LCP (ms) | 3886,6 | 3704,0 | 3677,6 | −26,4 | alvo 2,0 s: não esperado ainda, sem regressão |
| CLS | 0 | 0 | 0 | 0 | ≤ 0,05: ok |
| TBT (ms) | 127,5 | 35,0 | 31,5 | −3,5 | ≤ E0+50: ok |
| Main thread (ms) | 2392,7 | 1141,9 | 944,6 | −197,3 | — |
| Perf / A11y | 0,86 / 1 | 0,88 / 1 | 0,89 / 1 | +0,01 / 0 | — |
| benchmarkIndex | 2273,5 | 2082,5 | 2289,0 | — | paridade ±20%: ok |

`compare-baseline` marca "VIOLADO" só para LCP > 2,0 s absoluto (pré-existente; alvo de etapas posteriores).

## Tokens (candidatos G1)
| Token | Light | Dark |
|---|---|---|
| `--background` | `oklch(0.975 0.006 85)` | `oklch(0.17 0.006 60)` |
| `--card` / `--popover` | `oklch(0.988 0.005 85)` | `oklch(0.21 0.007 60)` |
| `--secondary` | `oklch(0.955 0.008 85)` | `oklch(0.25 0.007 60)` |
| `--muted` | `oklch(0.948 0.007 85)` | `oklch(0.25 0.007 60)` |
| `--muted-foreground` | `oklch(0.52 0.016 248)` ¹ | `oklch(0.75 0.01 70)` |
| `--border` | `oklch(0.885 0.01 85)` | inalterado (`oklch(1 0 0 / 0.09)`) |
| `--accent` (cyan, marca/preenchimento) | inalterado `oklch(0.74 0.111 190)` | inalterado `oklch(0.79 0.122 190)` |
| `--pillar-web` | `oklch(0.6 0.111 190)` ² | `var(--accent)` |
| `--pillar-mobile` | `oklch(0.6 0.13 160)` | `oklch(0.76 0.13 160)` |
| `--pillar-product` | `oklch(0.64 0.14 70)` ³ | `oklch(0.82 0.13 78)` |
| `--pillar-ai` | `oklch(0.56 0.16 295)` | `oklch(0.72 0.14 295)` |
| `--ring` / `--sidebar-ring` | `oklch(0.6 0.111 190)` ⁴ | `oklch(0.79 0.122 190)` ⁴ |
| `--surface-glow` | α 0.14 → 0.08 | α 0.18 → 0.10 |
| `--top-glow` (glow do topo, `body`) | `var(--surface-glow)` | `oklch(0.79 0.1 215 / 0.07)` |

¹ plano mantinha 0.54 (4.43:1 vs muted, já falhava na E0). ² `--accent` light dá 2.05:1 vs background — não serve como gráfico; fica como preenchimento com texto escuro (8.39:1). ³ plano 0.66 → 2.98:1. ⁴ antes `/ 0.55` e `/ 0.4` (light ≈1.5:1 vs background — indicador de foco falhava 1.4.11); agora opaco. `ring-ring/50` e `outline-ring/50` continuam translúcidos (halo); o indicador ≥3:1 é `ring-ring`/`border-ring`.

Fundo: removida a 2ª camada radial do `body`; glow do topo da página α 0.22/0.14 → 0.12/0.08. Dark (fechamento G1): h190 sobre charcoal quente compunha em teal/petróleo (pico h≈185) e a camada top-right h150 em oliva (h≈123); agora `--top-glow` h215 α 0.07 + `page.tsx` `dark:` com uma camada h215 α 0.08, sem a top-right. Light e `--surface-glow` (hovers dos cards) inalterados. Comparação: `g1-shots/5-hero-dark-antes-depois.png`.

## Contraste (tokens, WCAG)
| Par | Light | Dark | Mín |
|---|---|---|---|
| foreground / background · card · muted | 15.49 · 16.09 · 14.31 | 16.79 · 15.56 · 14.06 | 4.5 |
| muted-foreground / background · card · muted | 5.11 · 5.31 · 4.72 | 8.59 · 7.96 · 7.19 | 4.5 |
| pillar-web / background · card | 3.44 · 3.57 | 10.41 · 9.65 | 3 |
| pillar-mobile / background · card | 3.45 · 3.58 | 9.41 · 8.73 | 3 |
| pillar-product / background · card | 3.22 · 3.35 (muted 2.97) ⁵ | 10.81 · 10.02 | 3 |
| pillar-ai / background · card | 4.62 · 4.80 | 7.38 · 6.84 | 3 |
| ring (foco) / background · card | 3.44 · 3.57 | 10.41 · 9.65 | 3 |
| accent-foreground / accent | 8.39 | 9.84 | 4.5 |

⁵ **Regra:** `--pillar-product` não pode ser usado como gráfico informativo diretamente sobre `--muted` no light theme. Se o contexto surgir: superfície background/card, ou variante calculada ≥ 3:1. Token inalterado (E2 não o prevê sobre muted). Registrado também em `src/styles/tokens.css` e na spec §paleta.

Teste: `tests/unit/contrast.test.ts` (12 casos). Contraste renderizado (opacidades `/80`, `/88`, superfícies translúcidas): axe `color-contrast` em 8 cenários, zero violações.

## Overflow (raiz sem clip)
`overflow-x-clip` removido de `page.tsx`; nenhum clip global substituto. Auditoria de bounds (`findOverflow`) em 320/390/400/420/768/1024/1440 × pt-BR/en-US, chromium + webkit: 0 elementos.

| Origem | Correção |
|---|---|
| `site-header.tsx` — controles (PT/EN, tema, menu) estouravam 86 px em 320 (e vazavam 17 px do card em 390, invisível ao teste) | card `px-3` (`sm:px-5`); controles `gap-1 shrink-0`; marca `gap-2 min-w-0`; monograma `shrink-0`; nome `truncate` + `sr-only` abaixo de 25rem/400 px (label redundante ao monograma, spec §5.4; nome acessível completo preservado). Respiro nome↔PT/EN: 6 px em 390 (antes) → 16 px em 400, 36 px em 420 (`g1-shots/6-*`, `7-*`). Alvos 44 px mantidos |
| `language-switcher.tsx` | `p-0.5` (`sm:p-1`) |

## Âncoras e foco
- `html { scroll-padding-top: 7rem }` é a fonte única de offset; `scroll-mt-28` removido de `SectionWrapper`, `ExperienceCard`, `SelectedProjectCard`.
- `reveal.spec` › deep link: 10 alvos (`#experiencia #capacidades #projetos #como-penso #sobre #contato #uniguacu #atlas #slingui #devbox`) × 1280/390, motion completo: reveal `instant` + alvo abaixo do header + dentro do viewport. `anchors.spec` (reduce, 1440) mantido.
- Skip link "Pular para o conteúdo" / "Skip to content": 1º Tab, fixo acima do header (z-60), leva o próximo Tab para dentro de `<main id="conteudo" tabindex="-1">`.

## Screenshots
- `screens/*.jpg` (protocolo, full page, reduce) e `screens/no-preference/`.
- `screens/g1/` — recortes de viewport para o gate: `{light,dark}-{desktop,mobile}-{hero,experiencia,capacidades,projetos,skiplink,focusring}.jpg` (pt-BR, reduce).

## Registro de expected failures (após E1b)
| Teste | Status |
|---|---|
| keyboard › primeiro Tab foca o skip link | CONVERTIDO (verde) |
| overflow › sem overflow acidental @ 320px (pt-BR/en-US) | CONVERTIDO (verde) |

`grep -rn "EXPECTED-FAIL" tests/e2e` → vazio.
