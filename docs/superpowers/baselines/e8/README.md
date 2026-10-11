# E8 — QA completo, orçamentos e relatório E0 × Final

Build medido: HEAD `e2f6d57` + E8 (`layout.tsx`: Fraunces `preload: false`; `projects.ts`: `tone` sem consumidor removido), `BUILD_ID` `9dURHNe8qISc9cca9kO8S`. Lighthouse 12.8.2, HeadlessChrome/154, Playwright Chromium 153.0.8010.12. Mesmos comandos da `e1b/README.md` com `e8`.

## Mudanças da E8

1. **Fraunces `preload: false`** (spec §6.11, faltava): só aparece abaixo da dobra (citação do Sobre, learnings dos projetos); deixa de disputar banda com Manrope/Geist Mono e com a foto no load.
2. **`projects.ts`**: o tipo/campo `tone` ficou órfão na E6 (o accent passou para o diagrama). Removido.
3. **Testes novos**: `forced-colors.spec.ts` (dial, Atlas, DevBox, ClawDex, arco do CTA, barras do mapa, pontos da matriz sob `forcedColors: active`) e `qa-final.spec.ts` (teclado do início ao fim, console sem erro nem aviso de hidratação com motion completo em pt/en × 1440/390, viewport baixa/deitado/zoom 200%, resize entre breakpoints com uma só orientação de diagrama na árvore, `localStorage` bloqueado, axe com motion completo e página revelada em light/dark × desktop/mobile).

## 1. Protocolo oficial E0 × Final (3 runs, mediana; `summary.json`, `page-weight.json`, `static-bundle.json`)

Paridade: `benchmarkIndex` E0 2273,5 × Final 2400,5 (+5,6%, dentro de ±20%); mesma versão do Lighthouse e major do Chrome. O ambiente desta sessão é comparável com o histórico (diferente do Gate Hero, ver `e2/README.md` §2).

| Métrica | E0 | Final | Delta | Veredito | Orçamento |
|---|---|---|---|---|---|
| JS gz transferido | 205633 | 169824 | −35,8 KB | melhorou | ≤ +5 KB: ok |
| CSS gz transferido | 17345 | 21628 | +4,3 KB | piorou | ≤ +8 KB: ok |
| Bundle estático JS gz | 245132 | 230423 | −14,7 KB | melhorou | ok |
| Bundle estático CSS gz | 17207 | 21506 | +4,3 KB | piorou | ≤ +8 KB: ok |
| Imagens transferidas | 111736 | 27740 | −84 KB | melhorou (AVIF/WebP + `sizes`) | — |
| DOM nodes | 990 | 1570 | +580 | piorou (instrumento + 4 diagramas + matriz) | — |
| LCP (lab) | 3887 ms | 3683 ms | −204 ms | melhorou | **≤ 2,0 s: VIOLADO** (ver §3) |
| CLS | 0 | 0 | 0 | manteve | ≤ 0,05: ok |
| TBT | 127,5 ms | 54 ms | −73,5 ms | melhorou | ≤ E0 + 50: ok |
| Main thread | 2393 ms | 1607 ms | −786 ms | melhorou | — |
| Perf / A11y (Lighthouse) | 0,86 / 1 | 0,89 / 1 | +0,03 / 0 | melhorou / manteve | — |

`compare-baseline.mjs` sai com exit 1 **só** pela linha do LCP absoluto.

## 2. A/B na mesma sessão (`ab-same-session.json`, 5 runs alternados, medianas)

Build E0 (`631032a`, src = `47e14c2`) servida em :3300 a partir da worktree temporária fora do repo; Final em :3100.

| Métrica | E0 | Final | Veredito |
|---|---|---|---|
| TBT | 77 ms | 58,5 ms | melhorou (≤ E0 + 50: ok) |
| Main thread | 1583 ms | 1614 ms | manteve (+2%, ≤ E0 × 1,1: ok) |
| FCP | 1526 ms | 1679 ms | piorou (+153 ms; documento maior, ver §3) |
| LCP | 3756 ms | 3670 ms | melhorou |
| CLS | 0 | 0 | manteve |
| Perf / A11y | 0,88 / 1 | 0,88 / 1 | manteve |

## 3. LCP: investigação (pendência herdada da E2 §5)

O elemento LCP é o `<h1>` do Hero (texto SSR, visível no primeiro paint; não depende de JS nem de Reveal). Fases: TTFB ~0,48 s, load delay 0, **render delay ~3,2–3,5 s (88%)**.

Achados:

1. **Sem throttling, o h1 pinta junto com o FCP** (Playwright: FCP = LCP = 272 ms; Lighthouse observado: FCP = LCP em todas as etapas desde a E1b). Não existe um segundo paint tardio do h1.
2. O LCP do Lantern (simulado) inclui no grafo todo nó de rede e de CPU iniciado antes do paint observado. Como os scripts `async` do Next chegam antes do primeiro paint, o LCP simulado soma download + avaliação do JS (CPU 4×) ao caminho do texto.
3. **Experimento com JS bloqueado** (`--blocked-url-patterns=*.js`, mesma sessão): LCP simulado **2488 ms** (com JS: 3591 ms; FCP 1663 × 1669). Ou seja, **mesmo com zero JS o piso de HTML + CSS + fontes no perfil Slow 4G já passa de 2,0 s**.
4. O documento tem 475 KB (100 KB gz), dos quais 280 KB são o payload RSC inline (`self.__next_f`): o App Router serializa a árvore server inteira (SVG do instrumento e dos diagramas, matriz, classes) para hidratar. Por isso o FCP do A/B piorou 153 ms em relação à E0.

**Conclusão:** o alvo de 2,0 s em laboratório não se alcança com correções pontuais no escopo da E8 ("nenhuma feature nova"). Chegar lá exigiria mudança de arquitetura (cortar o JS de hidratação abaixo do piso do framework e/ou reduzir drasticamente o HTML/RSC). O orçamento **não foi relaxado**: fica registrado como VIOLADO, com melhora de −204 ms contra a E0, e vai para decisão do usuário (critério de parada 5).

## 4. Testes

| Suíte | Resultado |
|---|---|
| `tsc --noEmit` / `pnpm lint` / `pnpm build` | ok |
| Unit (`node --test`) | 34 / 34 |
| E2E Chromium + WebKit smoke | 214 / 214 |
| Captura de protocolo (`BASELINE_STAGE=e8 pnpm test:baseline`) | 20 / 20 |
| `grep -rn "EXPECTED-FAIL\|test.fail" tests` | vazio |
| `tests/e2e/axe-baseline.json` | `[]` (axe sem allowlist) |
| TODO / FIXME / placeholder / lorem em `src` | nenhum |

Cobertura pedida para a E8 → onde está: JS desabilitado e bundle bloqueado (`nojs`, `motion-policy`); reduced e ambiente OFF (`motion-policy`, `hero-motion`); teclado e foco (`keyboard`, `qa-final`); deep links (`reveal`, `anchors`); `localStorage` bloqueado (`motion-policy`, `qa-final`); troca de idioma (`reveal` › locale switch); resize (`qa-final`, `diagrams`); hidratação e console (`qa-final`, `smoke`); print (`reveal` › print); forced-colors (`forced-colors`); viewports 320/390/400/420/768/1024/1440 (`overflow`, Chromium + WebKit) + 1024×500, 568×320, 640×400 (`qa-final`).

## 5. Critérios de aceite da Fase 2 (spec §9)

| # | Critério | Status | Evidência |
|---|---|---|---|
| 1 | §8.1 e §8.2 passando; checklist §5.8 | ✅ automatizado / ⏳ NVDA e alto contraste real | §4; `manual-checklist.md` |
| 2 | Orçamentos §6.12–6.14 vs E0 | ❌ **só LCP absoluto** | §1–§3. JS, CSS, CLS, TBT, main thread: ok |
| 3 | Nenhum elemento técnico sem referente | ✅ | `manual-checklist.md` › revisão de labels |
| 4 | Nada invisível sem JS / reduced / falha de enhancement | ✅ | `nojs`, `reveal`, `motion-policy`, `axe` (`effectivelyHiddenText`) |
| 5 | MOTION OFF congela, persiste, sem flash | ✅ | `hero-motion` (toggle, congelamento, reload, primeira visita reduced) |
| 6 | pt-BR / en-US sincronizados | ✅ | `satisfies SiteContent` (tsc); testes em ambos os locales |
| 7 | Zero dependências novas de runtime | ✅ | `package.json`: dependências iguais à E0; só `@playwright/test` e `@axe-core/playwright` em dev |

## 6. Decisões G1–G9

| Gate | Data | Resultado | Registro |
|---|---|---|---|
| G1 cores OKLCH | 2026-10-04 | aprovado (`797be12`) | `e1b/README.md` |
| G2 composição do Hero | 2026-10-04 | aprovado no Gate Hero (`7ccc13c`) | `e2/hero-gate.md` |
| G3 limitação do framer | 2026-10-04 | não ocorreu (só hooks; adaptadores via `next/dynamic`) | `e2/README.md` |
| G4 faixas de `--p` | 2026-10-04 | aprovadas (Atlas, DevBox, ClawDex) | `e4/`, `e6/README.md` |
| G5 trilha de formação | 2026-10-04 | fora (padrão da spec) | `e3/README.md` |
| G6 link UniScale | — | fora da Fase 2 (domínio retornando 523) | spec §10 |
| G7 provas e respiro | 2026-10-04 | aprovados (trilho `1.35fr 1fr 1fr 1fr`; ≥ 900 px DevBox → ClawDex) | `e3/`, `e6/README.md` |
| G8 cards de capacidade | 2026-10-04 | aprovados | `e5/README.md` |
| G9 Como penso / Sobre | 2026-10-04 | aprovados | `e7/README.md` |

## 7. Capturas

- `screens/*.jpg`: protocolo (full page, reduced): pt-BR light 320/390/768/1024/1440, pt-BR dark 390/1440, en-US light 1440, en-US dark 390; `screens/no-preference/`.
- `screens/forced-colors-1440.jpg`.
- `hero/` (desktop light/dark, tablet, mobile pt/en, reduced) e `video/hero-cycle.webm`.

## 8. Pendências fora do que a E8 resolve

1. **LCP lab ≤ 2,0 s** (decisão do usuário, §3).
2. **NVDA + Chrome** e **alto contraste real do Windows** (checklist §5.8, itens 2 e 6): exigem execução humana.
3. **G6**: recolocar o link do UniScale quando o domínio voltar (commit separado).
4. Revisão final da branch inteira (plano §3).

## 9. Atualização em 2026-10-11 (após a E8)

- Item 1: **LCP lab target ≤ 2.0s — EXCEPTION ACCEPTED** pelo usuário. O orçamento acima continua registrado como
  VIOLADO e não foi alterado. Registro completo em `../final/README.md` §1.
- Item 4: revisão final da branch feita em `../final/README.md` (commit `fix: address final phase 2 review findings`).
- Itens 2 e 3 continuam pendentes.
