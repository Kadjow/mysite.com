# Baseline E1a — política de motion, Reveal CSS, CountUp

Mesmo protocolo e comandos da E0 (produção, porta 3100, Lighthouse@12 mobile ×3 mediana). `BUILD_ID` E1a: `vV_5DEHqdFhY3MYQF6Z70` (E0: `HM5nbONokAKQH3TZsTgOQ`). Lighthouse 12.8.2, Chromium 153 (Playwright), HeadlessChrome/154 (Lighthouse).

## Comandos
```bash
pnpm build && cat .next/BUILD_ID
node scripts/measure-static-bundle.mjs docs/superpowers/baselines/e1a/static-bundle.json
pnpm start --port 3100
for i in 1 2 3; do pnpm dlx lighthouse@12 http://localhost:3100 --only-categories=performance,accessibility --output=json --output-path=docs/superpowers/baselines/e1a/raw/run$i.json --chrome-flags="--headless=new" --quiet; done
node scripts/summarize-lighthouse.mjs docs/superpowers/baselines/e1a/raw docs/superpowers/baselines/e1a/summary.json
node scripts/measure-page-weight.mjs http://localhost:3100 docs/superpowers/baselines/e1a/page-weight.json
BASELINE_STAGE=e1a pnpm test:baseline          # 9 protocolo (reduce) + 4 suplementares (no-preference)
node scripts/compare-baseline.mjs docs/superpowers/baselines/e0 docs/superpowers/baselines/e1a
```

## Resultados E0 × E1a
| Métrica | E0 | E1a | Delta | Orçamento |
|---|---|---|---|---|
| JS gz (bundle estático) | 245132 | 206977 | -38155 (-37,3 KB) | ≤ +5 KB: ok |
| CSS gz (bundle estático) | 17207 | 17519 | +312 | ≤ +8 KB: ok |
| JS gz transferido (page weight) | 205633 | 167368 | -38265 | — |
| CSS gz transferido | 17345 | 17658 | +313 | — |
| DOM nodes (page weight) | 990 | 990 | 0 | — |
| DOM nodes (LH `dom-size`) | 972 | 971 | -1 | — |
| LCP (ms) | 3886,6 | 3704,0 | -182,6 | alvo 2,0 s: NÃO esperado na E1a, sem regressão |
| CLS | 0 | 0 | 0 | ≤ 0,05: ok |
| TBT (ms) | 127,5 | 35,0 | -92,5 | ≤ E0+50: ok |
| Main thread (ms) | 2392,7 | 1141,9 | -1250,8 | — |
| Perf / A11y | 0,86 / 1 | 0,88 / 1 | +0,02 / 0 | — |

Ressalva de paridade: `benchmarkIndex` E0 2273,5 vs E1a 2082,5 (-8%, dentro de ±20%, sem aviso). A queda de TBT/main thread vem de tirar framer-motion dos componentes (Reveal virou server component; CountUp sem framer). `compare-baseline` marca "VIOLADO" só para LCP > 2,0 s (esperado, alvo de etapas posteriores).

## Deep link × smooth scroll (correção na revisão da E1a)
Com `scroll-behavior: smooth` ativo desde o bootstrap, o salto inicial para `/#âncora` era animado (~1 s a partir do topo; idêntico na E0) e o RevealObserver marcava o alvo como `pending` → alvo entrava com fade. Agora o smooth só liga após a passada do observer (`html[data-motion="full"][data-hydrated]`), e o observer, se a hidratação vencer o salto do browser, pousa no fragmento antes de medir. Teste `reveal.spec` › deep link exige estado `instant` (RED 3/3 → GREEN). Sem JS/bundle bloqueado: sem smooth, salto nativo instantâneo.

## Screenshots
`screens/*.jpg` (9, protocolo reduce, full page) agora mostram conteúdo (na E0 saíam em branco). `screens/no-preference/` (4, viewport).

## Axe
8/8 cenários, zero critical/serious, `axe-baseline.json` vazio. `axe.spec.ts` agora também afirma `effectivelyHiddenText === []` antes do axe (conteúdo realmente visível nos cenários reduce).

## Registro de expected failures (após E1a)
| Teste | Motivo | Status | Etapa dona |
|---|---|---|---|
| nojs › sem JavaScript › todo texto essencial fica visível | Reveal framer opacity:0 no SSR | CONVERTIDO (verde) | E1a |
| nojs › bundle bloqueado não esconde conteúdo | Reveal dependia de hidratação | CONVERTIDO (verde) | E1a |
| nojs › reduced motion não esconde conteúdo | SSR opacity:0 + hidratação não corrige | CONVERTIDO (verde) | E1a |
| keyboard › primeiro Tab foca o skip link | skip link inexistente | permanece | E1b |
| overflow › sem overflow acidental @ 320px (pt-BR/en-US) | overflow do header mascarado pela raiz | permanece | E1b |
| keyboard › foco nunca fica escondido sob o header sticky | causa real era scroll-smooth incondicional ignorando reduced (as seções já têm `scroll-mt-28`) | **corrigido na E1a** — anotação removida; passa determinístico (3 runs da suíte completa). E1b ainda adiciona `scroll-padding-top` (teste vira regressão) | E1a |

Pendência E1b: reveal.spec "deep link" teve a asserção "alvo abaixo do header" adiada para a E1b Task 1.9.
