# Gate S2 — Hero → Provas → Career → Atlas

Build medido: working tree de S2 sobre `21b0fc3` (S1). Baseline imediato: `21b0fc3` (worktree, mesma máquina, mesma
sessão, execuções alternadas). Nenhum número histórico de outra sessão foi usado na comparação.

## Escopo entregue

- **Uma narrativa contínua no palco** (blueprint §5), cada transição = smoothstep de um segmento, composta por soma
  exata (`A + (B−A)·k1 + (C−B)·k2 + (D−C)·k3`), reversível, função pura do scroll:
  - **T1** (hero 0.45–0.90): o dial se decompõe; os nós dos pilares viram os nós das provas (troca invisível sobre o
    mesmo ponto), a espinha desenha. Hero sai de renderização em 0.92 (`data-gone`), sem replay de intro.
  - **Provas**: a prova lida acende só o nó de origem (halo + lead em direção ao texto).
  - **T2** (career-head): espinha → eixo do tempo; nós → suas fontes na linha do tempo; barras com prova crescem do
    próprio nó, as demais no próprio passo; o passo lido destaca a barra.
  - **T3** (atlas-case): linha do tempo → faixa de contexto; barra Atlas → tronco base → fork do diagrama; Atlas
    desenhado no palco por `--p`.
  - **kx** (capabilities 0–0.12): placeholder até S3 — camadas saem.
- Geometria compartilhada: `story-geometry.ts` (canvas do instrumento, linha do tempo real, caminhos dos nós) e
  `atlas-layout.ts` (mesmo layout do Atlas inline e do palco). 41 unit (geometria: todo ponto cabe no canvas, T2/T3
  pousam nos alvos certos).
- Texto: experiência virou passos narrativos (`career-step.tsx`); count-up removido (o número é o fato, não animação).
- Camadas do palco num chunk só do tier story (`next/dynamic`, `ssr:false`), `aria-hidden` + `inert`: o texto carrega
  todos os fatos.

## Screenshots (`shots/`)

| Arquivo | Cena |
|---|---|
| `story-1440-1-hero.jpg` | Pose imersiva (S1, inalterada) |
| `story-1440-2-t1-hero-decomposes.jpg` | T1 em curso |
| `story-1440-3-proofs.jpg` | Prova 2 lida → nó Produto aceso |
| `story-1440-4-t2-career.jpg` | Fim de T2: eixo do tempo, barras com prova crescidas dos nós |
| `story-1440-5-career-step.jpg` | Passo de carreira destacando a própria barra |
| `story-1440-6-t3-atlas.jpg` | T3: faixa de contexto + Atlas no palco |
| `mid-1024-experience.jpg` | Tier mid: mapa e diagrama inline convencionais |
| `static-390-experience.jpg` | Tier static (mobile) |

## Medições

| Métrica | S1 `21b0fc3` | S2 | Δ |
|---|---|---|---|
| JS carregado na abertura, desktop story (gz) | 171 047 B | 174 771 B | +3 724 (chunk das camadas, só story) |
| JS carregado na abertura, mobile (gz) | 171 047 B | 171 339 B | +292 |
| CSS carregado (gz) | 21 914 B | 22 801 B | +887 |
| Bundle estático JS gz | 228 308 B | 232 131 B | +3 823 |
| Bundle estático CSS gz | 21 780 B | 22 656 B | +876 |
| Nós de DOM (story / mid e static) | 1 575 | 1 584 / 1 493 | +9 / −82 |

Comprimento da página (pt-BR; en-US equivalente, ver `layout.json`):

| Viewport | Tier | S1 | S2 |
|---|---|---|---|
| 1920×1080 | story | 11,10 vh | 12,00 vh |
| 1440×900 | story | 13,18 vh | 14,27 vh (teto 21) |
| 1366×768 | story | 15,45 vh | 16,72 vh |
| 1200×800 | story | 15,04 vh | 16,32 vh |
| 1024×768 | mid | 16,59 vh | 16,83 vh |
| 390×844 | static | 22,76 vh | 22,20 vh |

Arquivos: `layout.json`, `page-weight.json`, `static-bundle.json` (build `IGrWyT9MM7PT3d0FLpLP6`).

## Comportamento por tier

- **Desktop story (≥ 1200×600, motion full)**: palco sticky desenha mapa e Atlas; no texto, `.career-map` e a figura
  inline do Atlas saem (a legenda factual fica na árvore). Driver: layout lido só em start/resize/ResizeObserver; por
  frame só aritmética + escrita de `--sp-*` alterados; limiares só ao cruzar.
- **Mid (768–1199 ou altura < 600)**: sem palco, sem chunk de camadas. Career Map inline + diagrama do Atlas com
  revelação one-shot (`--p` 0 → 1).
- **Static (< 768, print)**: estado final, sem animação; passos narrativos em coluna.
- **Reduced motion**: tier static ao vivo (troca sem reload); `--p = 1`, nenhuma animação de sistema rodando.
- **Sem JS**: sem `data-tier` ⇒ estado final.

## Investigação de paint/raster (gate de performance)

**Método.** Playwright + CDP, Chromium 153 em headless novo com **raster por GPU** (ANGLE D3D11, GTX 1650 —
conferido em `chrome://gpu`), 1440×900, `Input.synthesizeScrollGesture` de 0 até o início de capabilities + 300 px
(5 124 px, 1 600 px/s), CPU 1× e 4×. Frames por intervalo de rAF; trace `devtools.timeline` para RecalcStyle
(`UpdateLayoutTree`, com `elementCount`), Layout, PrePaint, Paint, Layerize, Raster (`RasterTask`), Script (união de
spans) e long tasks (> 50 ms). Configs alternadas na mesma sessão (ordem invertida a cada rodada), medianas. Isolamento
por CSS injetado (`display:none`) — nada de hack no código.

**A hipótese anterior (raster) era artefato de medição.** O headless-shell padrão do Playwright rasteriza em
software; lá o palco sticky parecia custar raster. Com GPU real, raster fica em 15–40 ms no percurso inteiro em
**todas** as configs (inclusive sem palco). Paint também é pequeno. O custo era **RecalcStyle**.

**Matriz de camadas** (4×, 3 rodadas, antes da correção):

| config | frame ms | p95 | style | layout | paint | raster | script | main | long tasks |
|---|---|---|---|---|---|---|---|---|---|
| S1 | 58,6 | 183 | 2303 | 70 | 238 | 17 | 529 | 6631 | 44 |
| S2 | 47,1 | 100 | 2278 | 72 | 250 | 21 | 376 | 6649 | 60 |
| sem dot field | 46,3 | 117 | 2275 | 75 | 286 | 22 | 356 | 6588 | 54 |
| sem mask | 44,4 | 100 | 2083 | 76 | 310 | 18 | 357 | 6406 | 54 |
| sem nós | 44,3 | 100 | 2142 | 98 | 271 | 16 | 385 | 6430 | 58 |
| sem halos | 37,4 | 100 | 1973 | 47 | 251 | 22 | 357 | 6111 | 32 |
| sem barras | 31,9 | 83 | 1909 | 53 | 208 | 28 | 294 | 5564 | 33 |
| sem labels | 31,6 | 84 | 1877 | 51 | 294 | 26 | 353 | 5739 | 38 |
| sem Atlas | 28,4 | 67 | 1631 | 41 | 294 | 27 | 299 | 5242 | 16 |
| sem linhas | 40,9 | 100 | 2075 | 67 | 273 | 20 | 337 | 6263 | 58 |
| sem Hero | 40,6 | 84 | 2129 | 59 | 283 | 19 | 350 | 6424 | 54 |
| sem SVG | 40,5 | 100 | 2171 | 65 | 234 | 18 | 407 | 6358 | 47 |
| sem camadas | 22,6 | 50 | 1274 | 31 | 192 | 20 | 673 | 5252 | 8 |
| sem palco | 19,4 | 33 | 423 | 30 | 205 | 18 | 797 | 3934 | 2 |

(ms totais no percurso; frame = média do intervalo de rAF.)

**Diagnóstico.** Cada escrita de `--sp-*` no palco invalida o estilo de todo o subárvore. Camadas com opacidade 0
fora da própria cena (Atlas antes de T3, rótulos dos pilares depois de T2, anos e nomes das barras depois de T3, barras
antes de k2b, todas as camadas depois de kx) continuavam sendo restilizadas a cada frame. Atlas era a maior fatia;
nenhuma camada **visível** domina o resto.

**Correção (Caso A, parcial).** Janelas de cena (`SCENES` em `story-stage.tsx`): ao cruzar o limiar, o palco ganha
`data-scene-*` e a camada fora da janela vai para `display:none` (mesmo padrão do `data-gone` do Hero). Fora de
renderização ⇒ fora do recalc. Os limiares coincidem com os pontos em que a opacidade da camada já é exatamente 0.

- **Visualmente neutra, provado:** screenshot com gating × com gating desligado (CSS forçando `display`) em 34
  posições, incluindo ±2 px de cada limiar: idênticas byte a byte, exceto 2 posições no limiar do Hero onde a
  diferença é igual ao ruído entre duas capturas sem mudança (3–10 px, Δ ≤ 1 — animação do instrumento).
- E2E novo: `cenas: camada fora da própria janela sai da renderização (ida e volta)`.

**Resultado** (mesma sessão, alternado; 4× com trace 5 rodadas, demais 3–5):

| config | frame 1× | p95 1× | frame 4× | p95 4× | style 1× | main 1× | long tasks 1× | long tasks 4× |
|---|---|---|---|---|---|---|---|---|
| S1 | 22,7 | 33,5 | 73,7 | 183 | 1466 | 4340 | 0 | 46 |
| S2 sem gating | 18,6 | 33,4 | 59,4 | 117 | 1092 | 3280 | 0 | 61 |
| **S2** | **17,9** | **33,3** | **43,0** | **83** | **825** | **2836** | **0** | **18** |
| sem palco | 16,7 | 16,9 | 19,5 | 33 | 158 | 1233 | 0 | 0 |

Elementos restilizados no percurso (1×): S2 sem gating 36 100 → S2 19 846 (S1: 30 518).

**Restante (Caso B).** Com gating, nenhuma camada isolada explica o que sobra (matriz com gating: remover qualquer
camada visível move style em ≤ ~12 %, dentro do ruído). O resto é o recalc das camadas **visíveis** na cena corrente
— inerente a desenhar por CSS vars. Reduzir mais exigiria trocar a arquitetura do driver (escrever vars por elemento),
fora de "simples e seguro".

**Aceite.** Gate S2 de performance aceito:

- zero long task a 1×; a 4×, 18 vs 46 do S1;
- main thread −35 % vs S1 (1×); script menor que S1;
- nenhum layout read por frame (driver: aritmética pura); nenhum render React por frame;
- progresso continua 100 % CSS/SVG;
- 1×: 17,9 ms/frame médio (piso sem palco 16,7) — fluido;
- 4×: custo documentado como recalc de estilo das camadas visíveis, não raster/paint;
- S2 é mais barato que S1 em todas as métricas: o S1 mantinha o Hero renderizado no track inteiro.

## Testes

`tsc` limpo · lint limpo · **41/41 unit** · específicos (story, diagrams, reveal, hero-motion; chromium + webkit-smoke)
**96/96** · suíte completa **264/264 E2E**. Inclui: nó nasce sobre o pilar (T1), prova acende só a origem, provas
pousam nas barras da própria fonte (T2), passo destaca a própria barra, continuidade (palco nunca esvazia do Hero ao
fim do Atlas), rótulos do Atlas sem sobreposição (1200/1920 × pt-BR/en-US), mesmas arestas inline/palco, camadas fora
dos tiers story, janelas de cena ida e volta.
