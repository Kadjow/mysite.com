# Gate S1 — Story infrastructure

Build medido: working tree do commit S1 (base `38e46be`). Baseline: `540ffa2` (worktree, mesma máquina, mesma sessão).

## Escopo entregue

- Tiers `story` (≥ 1200×600 + motion full) · `mid` (768–1199 ou altura < 600) · `static` (< 768, reduced, print);
  sem JS ⇒ sem atributo ⇒ estado final. Decididos no bootstrap inline (`data-tier`), atualizados ao vivo pelo store.
- `StoryTrack` + rig absoluto + palco sticky (`top = header`, `100svh − header`).
- Driver nativo (`story-driver.ts`): mede só no start/resize/ResizeObserver; por frame só aritmética e escrita de
  `--sp-<seg>` que mudou; limiares só ao cruzar (Hero dormente: pillars e toggle `inert`, ambient pausado).
- Pendência de reload/back-forward/hash (`data-story-pending`) com failsafe CSS de 2,5 s.
- Pose imersiva do Hero (campo de pontos no palco todo, anel ≈ 72–74 % da altura, encostado à borda direita) e T0
  (graduação gira e perde ticks finos, escala volta à pose de palco). Escala por altura de viewport para manter toggle e
  pillars (focáveis) inteiros na tela de 1200×600 a 2560×1440.
- Removidos: saída por scroll antiga (`ExitDriver`, `--exit`, handoff), intro e playhead one-shot no mobile (D7),
  count-up fora do tier mid.

## Correções feitas na retomada

- Especificidade: regras de ambient com `[data-tier]:not(...)` passaram a vencer as de play-state (toggle OFF e palco
  dormente não pausavam). Teste de tier em `:where()`.
- `measure-layout.mjs` lia `data-story` (inexistente); agora `data-tier`.
- Specs antigos do Hero (exit, intro mobile) reescritos para o contrato novo (T0; mobile estático).

## Medições

| Métrica | `540ffa2` | S1 | Alvo |
|---|---|---|---|
| JS carregado na abertura (gz, 1440 e 390) | 169 896 B | 171 047 B (+1 151) | ≤ +3 KB |
| CSS carregado (gz) | 21 634 B | 21 914 B (+280) | ≤ +6 KB |
| Bundle estático JS gz | 230 493 B | 228 308 B (−2 185) | — |
| Nós de DOM | 1 574 | 1 575 | — |
| Comprimento 1440×900 (pt-BR) | 13,04 vh | 13,18 vh | projeção §6 ≈ 19,1 vh, teto 21 |
| Scroll scriptado 1440, CPU 4× (3 runs) | 3–4 long tasks, 154–185 ms | 4 long tasks, 141–175 ms | sem regressão (S5: investigar as já existentes) |

Arquivos: `layout.json`, `static-bundle.json`, `page-weight.json` (S0 e S1).

## Testes

`tsc` limpo · 35/35 unit · lint limpo · **250/250 E2E** (chromium + webkit-smoke), incluindo `story.spec.ts`: matriz de
tiers (1199/1200, altura 599/600, 767/768, 390), reduced ao vivo, sem JS, resize 1440 → 900 → 1440, sticky do Hero ao
fim do track, progresso monotônico e em sincronia com o layout, determinismo (por cima, por baixo, reload), Page Down/Up,
Espaço, End/Home, rajada de wheel, deep links, Hero dormente, Tab com foco visível, pose imersiva em 5 resoluções.
