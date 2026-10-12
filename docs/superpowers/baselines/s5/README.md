# Gate Final 2.5 — QA completo + performance vs `540ffa2`

Build medido: `4e61e9d` (S1–S4 + montagem das camadas em transição). Baseline: `540ffa2` (worktree, mesma máquina,
mesma sessão, execuções alternadas). Gates por etapa: `s1/`, `s2/`, `s3/`, `s4/`.

## Resultado

**Funcional: verde.** **Performance: verde no mobile e na fluidez do scroll; dois itens âmbar no desktop**,
documentados abaixo para decisão: TBT de carregamento e trabalho total do main thread durante o scroll.

## QA (blueprint §19, S5)

Todos cobertos por E2E (chromium + webkit-smoke). **Suíte completa: 279/279** (9,3 min) · 46/46 unit · `tsc` e lint
limpos.

| Item | Cobertura |
|---|---|
| Scroll lento | progresso monotônico e em sincronia com o layout; continuidade do Hero ao fim do ClawDex em passos de 150 px |
| Scroll rápido | rajada de wheel não deixa progresso preso; salto até o fim deixa as figuras no estado certo (DevBox final, ClawDex desmontado) |
| Scrollbar | scroll nativo move a página pela distância pedida |
| Page Up/Down, Home/End, Espaço | estados coerentes |
| Deep links | cada âncora: alvo visível sob o header, palco coerente |
| Refresh | determinismo: o mesmo estado chegando por cima, por baixo e por reload |
| Resize | 1440 → 900 → 1440 sai do story e volta sem progresso antigo; sem overflow entre breakpoints |
| Reduced ao vivo | vira static na hora, vars removidas; sem animação do sistema |
| 1199 ↔ 1200 | tier alterna ao vivo; matriz de tiers (altura 599/600, 767/768, 390) |
| Zoom 200% | sem overflow (viewport curta, deitado, 200%) |
| Teclado / foco | Tab percorre o track com foco visível, opaco e fora do header; controles do Hero `inert` quando decompostos |
| A11y | axe com motion completo (desktop/mobile × light/dark), axe da matriz no story, uma representação por fato |
| Console | sem erro nem aviso (inclui hidratação), pt/en, desktop e mobile |
| CPU 4× | medido abaixo |

## Performance vs `540ffa2`

Método: Playwright + CDP, Chromium 153 headless novo com **raster GPU**, configs alternadas na mesma sessão.

### Carregamento (CPU 4×, mediana de 10 rodadas no desktop; 6 no mobile)

| | `540ffa2` | final | Alvo (§10) |
|---|---|---|---|
| CLS desktop / mobile | 0,003–0,0056 / 0 | **0 / 0** | 0 ✓ |
| TBT mobile 390 | 398 ms | **334 ms** | sem regressão ✓ |
| LCP mobile 390 | 488 ms | 520 ms | — (exceção de LCP aceita na Fase 2) |
| TBT desktop 1440 | 427–486 ms | 599–739 ms | sem regressão **âmbar** |
| LCP desktop 1440 | 552–580 ms | 616–628 ms | — |

- **Desktop TBT, investigação:**
  - com trace, o trabalho total do load é **igual** (main 4 699 vs 4 736 ms a 4×);
  - o layout cai (702 vs 816 ms) e o script sobe (+433 ms): é a renderização React do palco (o chunk do React vai
    de 420 para 572 ms);
  - correção aplicada: as camadas montam numa **transição** (renderização fatiada; deep link e reload montam na
    hora), e o delta de TBT caiu de +253 para +172 ms;
  - o que resta: duas tasks recorrentes de layout da página (~340–395 ms a 4×) no tier story;
  - o ruído é alto: o próprio `540ffa2` varia de 200 a 1 000 ms de TBT por rodada.
- O mobile (static) não carrega o palco nem o chunk das camadas.

### Scroll da página inteira (1440×900, ~14 000 px, alternado)

| | `540ffa2` 1× | final 1× | `540ffa2` 4× | final 4× |
|---|---|---|---|---|
| frame médio | 10,9 ms | **10,4 ms** | 18,3 | 19,6 |
| p95 | 34,5 ms | **20,9 ms** | 76,2 | 76,4 |
| frames > 33 ms | 52 | **17** | 81 | 112 |
| main thread | 6 143 ms | 9 068 ms (+48%) | 11 893 | 14 749 (+24%) |
| style | 921 ms | 2 545 ms | 1 893 | 4 034 |
| script | 900 ms | **592 ms** | 1 964 | 1 200 |
| long tasks | 0 | 1 (~52 ms) | 34 | 54 |

(Long tasks a 4×: eventos únicos, metade da contagem bruta do harness, que soma `RunTask` aninhado.)

- **Fluidez a 1× melhor que o baseline:** p95 cai de 34,5 para 20,9 ms e os frames acima de 33 ms caem de 52 para
  17. O framer do scrub inline saiu (script −34%).
- **Âmbar:** +48% de main thread a 1×, por recalc de estilo das camadas do palco. É o custo do conceito aprovado
  (um palco que se transforma do Hero aos Labs, onde o `540ffa2` tinha seções estáticas), já reduzido:
  - fora da cena, cada camada sai de renderização (S2: −28% de style);
  - grupos SVG ocultos foram movidos para `<svg>` próprios (S3: região S2 voltou ao nível do baseline).
- A long task de ~52 ms a 1× e as de 4× vêm dos "flips" de cena: uma subárvore entra em renderização e é estilizada
  pela primeira vez. A 4×, o baseline também já tinha 34; a meta "0 long task a 4×" não era atendida nem pelo
  `540ffa2`.
- Custo por elemento estrutural (S3): elemento que declara custom property própria perde o cache de propriedades e
  reaplica as regras universais da base (Tailwind/shadcn com `var()`). Reduzir mais exige reescrever a base de
  estilos ou o driver (escrever vars por camada), fora de "simples e seguro".

### Peso e comprimento

| | `540ffa2` | final | Alvo |
|---|---|---|---|
| JS na abertura, mobile (gz) | 169 896 B | 170 823 B (+927) | ≤ +3 KB ✓ |
| JS na abertura, desktop sem o chunk do palco (gz) | 169 896 B | 170 812 B (+916) | ≤ +3 KB ✓ |
| Chunk das camadas do palco (gz, só story) | — | 6 049 B | ≤ 12 KB ✓ |
| CSS (gz) | 21 634 B | 24 476 B (+2 842) | ≤ +6 KB ✓ |
| Bundle estático JS gz | 230 493 B | 225 626 B (−4 867) | — |
| Nós de DOM (story / static) | 1 574 | 1 694 / 1 491 | — |
| Comprimento 1440×900 (pt-BR) | 13,04 vh | 15,54 vh | alvo 18–20, teto 21 |

Comprimento abaixo do alvo: as transições acontecem enquanto o texto passa (sem scroll morto) e o texto foi
comprimido nos cortes de duplicação. Não alonguei a página artificialmente.

## Pendências para decisão (sem push, merge nem release)

1. **TBT desktop** +~170 ms a 4× (~+40 ms a 1×). Aceitar, ou abrir uma frente de otimização estrutural: base de
   estilos ou vars por camada no driver.
2. **Main thread do scroll desktop** +48% a 1×, com fluidez melhor que o baseline. Mesma decisão.
3. **Comprimento** 15,5 vh, abaixo do alvo de 18–20: aceitar como está ou dar mais pausa a alguma cena.

## Commits da Fase 2.5

`21b0fc3` S1 · `2d7ad63` S2 · `a7044d3` S3 · `c0616bf` S4 · `4e61e9d` perf (transição) · este gate.
