# Gate Hero (E2) — medições

Build medido: `9ab6e92` (E2a + E2b + perf), `BUILD_ID` `TqiNY5UiOdNoaIHUw8phr`. Lighthouse 12.8.2, HeadlessChrome/154, Playwright Chromium.

## 1. Protocolo oficial (E0), 3 runs, contra os números históricos da E0

`summary.json`, `page-weight.json`, `static-bundle.json`. Comandos iguais aos da `e1b/README.md` com `e2`.

| Métrica | E0 (histórico) | E2 | Orçamento |
|---|---|---|---|
| JS gz transferido | 205633 | 169153 | ok (−36,5 KB) |
| CSS gz transferido | 17345 | 20107 | ok (+2,7 KB ≤ +8 KB) |
| Bundle estático JS / CSS gz | 245132 / 17207 | 221117 / 19958 | ok / ok |
| DOM nodes | 990 | 1110 | — (+120: instrumento) |
| LCP | 3887 ms | 3708 ms | melhorou; alvo absoluto 2,0 s violado desde a E0 |
| CLS | 0 | 0 | ok |
| TBT / main thread | 127,5 / 2393 ms | 403 / 4893 ms | "VIOLADO" — **não comparável**, ver §2 |

## 2. Por que o histórico não serve como referência aqui

Na sessão do gate, a mesma build da **E1b** (que registrou TBT 31,5 ms na época) mediu TBT 540–790 ms. A máquina estava mais carregada que na E0/E1b (outros apps e o `next dev` do usuário recompilando), e `benchmarkIndex` não captura esse ruído. Daí a regra adotada: **orçamentos de main thread são avaliados por A/B na mesma sessão**. As builds de referência E0 (`631032a`, src = `47e14c2`) e E1b (`797be12`) rodam em worktrees temporárias fora do repo, com Lighthouse alternado entre elas.

## 3. A/B na mesma sessão (`ab-same-session.json`), 5 runs alternados, medianas

| Métrica | E0 | E2 | Veredito |
|---|---|---|---|
| TBT | 189 ms | 60 ms | melhorou (orçamento ≤ E0 + 50: ok) |
| Main thread | 2628 ms | 1251 ms | melhorou (≤ E0 × 1,1: ok) |
| LCP | 3896 ms | 3631 ms | melhorou |
| CLS | 0 | 0 | ok |
| Perf / A11y | 0,85 / 1 | 0,89 / 1 | ok |

Proxy determinístico de TBT (trace Chromium, CPU 4x, 412×823, soma de long tasks − 50 ms, mediana de 5): **E0 887 · E1b 1138 · E2 antes do fix 1307 · E2 777**.

## 4. Regressão encontrada e corrigida no gate (`9ab6e92`)

A primeira medição da E2b mostrou TBT/main thread acima da E1b. As causas abaixo foram isoladas por trace, não por suposição:

1. O frameloop do framer-motion (`useScroll` ×2) media alvos durante a hidratação e forçava recalc de estilo do documento inteiro: 552 ms @4x. Agora os adaptadores ficam em `instrument-adapters.tsx`, carregado via `next/dynamic` no 1º scroll / 1º pointer fino.
2. O intro mobile lia layout (`isInViewport`, `getAnimations`): ~240 ms @4x. Agora um único IntersectionObserver decide, e o CSS declara o intro só sob `data-intro`.
3. Um `requestAnimationFrame` lia `scrollY`, forçando layout. Removido; âncoras e posição restaurada já disparam `scroll`.
4. **Pré-existente desde a E0:** o `disableTransitionOnChange` do next-themes inseria e removia uma folha global 2× na montagem, cada vez com recalc completo (~260 ms @4x). Agora a supressão de transições acontece só no clique do toggle de tema.
5. O store de motion só escreve atributos no `<html>` quando o valor muda. As regras de reduced usam listas explícitas em vez de `:is()`.

## 5. LCP (pendência para E8)

O elemento LCP é o `<h1>`: TTFB 0,46 s, render delay 3,2 s (87%), FCP 1,5 s. Pré-existente (E0 3,9 s); a E2 não regrediu. Investigar na E8 (fontes/`font-display`, trabalho antes do paint) sem relaxar o alvo.

## 6. Capturas
- `hero/` — `desktop-light`, `desktop-dark`, `tablet`, `mobile-pt`, `mobile-en`, `reduced` (viewport, motion completo, intro concluído); `forced-colors`, `short-landscape` (844×390), `mobile-320`.
- `video/hero-cycle.webm` — um ciclo ambiente completo (14 s) + saída por scroll.
- `screens/` — protocolo (full page, reduce).
- Nota: a captura do Hero passou de screenshot de elemento para screenshot de viewport. O screenshot de elemento rolava a página quando `#inicio` > viewport e disparava (corretamente) a saída por scroll, registrando um estado que não é o de repouso.
