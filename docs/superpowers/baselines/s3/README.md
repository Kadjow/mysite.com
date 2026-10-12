# Gate S3 — Capacidades → DevBox → Spark/PDF → ClawDex

Build medido: working tree de S3 sobre `2d7ad63` (S2). Baseline imediato: `2d7ad63` (worktree, mesma máquina, mesma
sessão, execuções alternadas).

## Escopo entregue

A narrativa continua no mesmo palco, por transformação (blueprint §5):

```text
Atlas ─T4─► matriz de evidência ─T5─► trilho DevBox ─respiro─► ponto ─T6─► ClawDex
```

- **T4 Capacidades** (`capabilities-head`): o Atlas sai, e cada um dos 4 nós de prova (que vêm do Hero) pousa na
  **célula da própria fonte** (mobile × Atlas, produto × Atlas, web × UNIGUAÇU, IA × DevBox; as quatro estão em
  `EVIDENCE`). Arquitetura × Atlas sobe do trilho de entrega do diagrama. Os nomes da faixa de contexto deslizam e
  ficam de pé como cabeçalhos das colunas; Go Coffee sai (sem evidência declarada). Projetos, labs e formação entram
  apagados. O passo lido (`cap-<id>`) acende a própria linha. Lê-se: experiência → evidência → capacidade.
  - O palco desenha **só** as 18 relações de `evidence.ts` (unit-testado).
  - Texto (D2): no tier story a tabela sai. Cada capacidade vira um passo, e os links "Onde aparece" levam as 18
    relações, uma vez. IA continua **em aprofundamento** (linha tracejada no palco, badge no texto).
  - Mid (768–1199): tabela estática. Static (< 768, reduced): tags.
- **T5 DevBox** (`devbox-head`): a matriz recua, **exceto a coluna DevBox**, que vira o trilho vertical (o cabeçalho
  "DevBox" fica como título). O nó DevBox, estacionado desde T2, é o playhead: percorre inspect → plan → init → up.
  Na sequência vêm as decisões, com a fronteira **produção** desenhada abaixo (o trilho termina antes dela, testado
  no inline, no palco e em unit), e o estado, com os comandos auxiliares. Nada de terminal. Os chips `<code>` saem
  em todos os tiers (§8): os comandos ficam na figura e na caption.
- **Respiro** (`interlude`): o DevBox encolhe até o ponto que permanece; o palco aquieta. Spark e PDF Transcribe em
  largura total, fluxo normal.
- **T6 ClawDex** (`clawdex-head`): o ponto viaja até o agente e se divide em Discord · agente · Linear GraphQL. Os
  passos do texto dirigem o `--p` da própria figura:
  problema → construído (memória, leitura livre) → leitura ≠ mutação (PREVIEW, portão fechado) → **HOLD** → humano →
  execução + aprendizado.
  - **HOLD** (`clawdex-hold`): o `--p` chega a WAITING FOR HUMAN no primeiro quarto do passo e **fica**. O rótulo
    ganha destaque e o portão segue fechado enquanto o scroll continua normalmente (40vh, sem hijack).
  - **HUMANO** fica fora da pista do agente; a linha de confirmação chega antes de o portão abrir (CONFIRMED →
    EXECUTE). Não há aresta agente → portão nem autoaprovação. O invariante vale na figura inline, no palco e em
    unit (`RANGES`).
- Layouts DevBox/ClawDex extraídos para `devbox-layout.ts` / `clawdex-layout.ts` (mesmo padrão do Atlas). O palco
  usa `Frame` com layouts próprios em `story-geometry.ts`.
- **Motor de scrub inline removido** (`scroll-progress.tsx`, `scroll-driver.tsx`, framer): no tier story o palco
  desenha todas as figuras, e o canvas inline não é renderizado (blueprint §12).
- Placeholder de saída das camadas: Labs 0–0,12 (S4 assume daí).

## Screenshots (`shots/`, 1440×900 pt-BR)

`capabilities-head-0.5` (T4 em trânsito) · `cap-product-0.5` (linha Produto acesa) · `devbox-head-0.9` (a coluna
vira trilho) · `devbox-status-0.8` (fluxo + fronteira + auxiliares) · `interlude-0.5` (respiro) ·
`clawdex-built-0.8` · `clawdex-hold-0.6` (HOLD) · `clawdex-human-0.9` (humano → CONFIRMED).

## Medições

| Métrica | S2 `2d7ad63` | S3 | Δ |
|---|---|---|---|
| JS carregado na abertura, desktop story (gz) | 174 771 B | 176 814 B | +2 043 (chunk das camadas) |
| JS carregado na abertura, mobile (gz) | 171 339 B | 170 776 B | −563 |
| CSS carregado (gz) | 22 801 B | 24 097 B | +1 296 |
| Bundle estático JS gz | 232 131 B | 225 578 B | **−6 553** (framer scrub fora) |
| Bundle estático CSS gz | 22 656 B | 23 934 B | +1 278 |
| Nós de DOM (story / mid e static) | 1 584 / 1 493 | 1 685 / 1 482 | +101 / −11 |

Comprimento (pt-BR; en-US equivalente em `layout.json`):

| Viewport | Tier | S2 | S3 |
|---|---|---|---|
| 1920×1080 | story | 12,00 vh | 12,98 vh |
| 1440×900 | story | 14,27 vh | 15,37 vh (alvo 18–20, teto 21) |
| 1366×768 | story | 16,72 vh | 17,94 vh |
| 1200×800 | story | 16,32 vh | 17,54 vh |
| 1024×768 | mid | 16,83 vh | 16,78 vh |
| 390×844 | static | 22,20 vh | 22,11 vh |

## Performance

Mesmo método do Gate S2 (Playwright + CDP, Chromium 153 headless novo com raster GPU, 1440×900,
`synthesizeScrollGesture` de 0 ao início de Labs + 300 px = 10 469 px, configs alternadas). As rodadas foram mais
leves (2 por config) porque a máquina ficou com pouca memória durante a sessão.

**Achado (Caso A): grupo SVG com `display:none` continua sendo restilizado.** Na primeira medição, o S3 restilizava
**2× mais elementos que o S2 na própria região do S2** (Hero → Atlas), onde as camadas novas nem aparecem. Causa: o
`<g class="story-matrix">` oculto ficava dentro do SVG principal, e o Blink continua estilizando descendentes de SVG
ocultos a cada escrita de progresso. Correções:

- a matriz ganhou `<svg>` próprio (um `<svg>` raiz oculto sai do recalc). As 37 células vazias viraram um único
  `<path>`;
- o nó DevBox (o único que segue após T5) ganhou `<svg>` próprio. O SVG principal (espinha, barras, 3 nós) sai
  inteiro de renderização após T5.

Região S2 depois da correção: 5 828 elementos restilizados (S2: 5 254), main thread 2 006 ms (S2: 2 910).

Também medido e descartado: container queries, `color-mix` com `calc`, transforms e opacidade por elemento (nenhum
mexe no style). O custo por elemento é estrutural: um elemento que declara custom property própria perde o cache de
propriedades casadas e reaplica as regras universais da base (Tailwind/shadcn com `var()`). Reduzir isso exigiria
reescrever a base de estilos ou o driver: não é "simples e seguro".

**Resultado final (percurso inteiro, até Labs):**

| config | frame médio | p95 | frames > 33 ms | style | main | script | long tasks |
|---|---|---|---|---|---|---|---|
| 1× S2 | 10,0 | 27,5 | 45 | 1 467 | 7 026 | 901 | 2 |
| 1× **S3** | **10,6** | **27,4** | **16** | 2 298 | **7 553** | **401** | **2** |
| 1× sem palco | 7,3 | 7,2 | 0 | 274 | 3 895 | 660 | 0 |
| 4× S2 | 16,5 | 69,4 | 86 | 1 998 | 9 763 | 1 637 | 56 |
| 4× **S3** | 17,1 | 69,4 | 87 | 3 392 | 11 729 | 853 | 76 |

(ms totais no percurso; long tasks = eventos `RunTask` > 50 ms, a mesma contagem nas duas colunas.)

**Aceite (Caso B no restante).**

- 1×: **zero long task nova** (2 = 2); frames acima de 33 ms caem de 45 para 16; p95 igual; main +7,5% com script
  −55%. Fluido.
- Por cena, o S3 custa o mesmo que as cenas do S2. O que soma no total é o S3 desenhar 3 cenas em ~5 000 px que o
  S2 deixava com o palco vazio: é o conceito aprovado.
- 4×: main +20%, long tasks 56 → 76. São os "flips" de cena (uma subárvore entra em renderização: 34–55 ms) e o
  recalc das camadas visíveis. Documentado como custo de estilo, não de raster nem paint.
- Nenhum layout read por frame, nenhum render React por frame, progresso 100% CSS/SVG.

## Testes

`tsc` limpo · lint limpo · **46/46 unit** (novos: matriz = `EVIDENCE`; colunas agrupadas; nós pousam na própria
célula; trilho DevBox antes da produção; invariante humano → portão em inline/vertical/palco).

E2E:

- Specs focados (story, capabilities, projects, diagrams, reveal, hero-motion; chromium + webkit-smoke): 136/136
  antes da correção de performance. Depois dela, todos verdes (as falhas da rodada foram timeouts sob carga e
  passaram ao re-rodar).
- Suíte completa, uma vez, depois da correção: **270/276**. As 6 falhas foram todas `Test timeout of 30000ms`, com a
  máquina sob carga (a suíte levou 12,7 min; o normal é ~4,5). Re-rodadas isoladas com 1 worker: as 6 passaram.
  Duas delas percorrem a página inteira e ficaram legitimamente mais longas com o S3 (track maior, 18 links
  focáveis): ganharam timeout explícito (Tab no track: 120 s; console em desktop + mobile: 90 s).

E2E novos ou alterados:

- **story S3:** nós pousam nas células; linha lida acende só a própria; DevBox playhead em up e trilho antes da
  produção; ClawDex no palco com as mesmas arestas, sem agente → portão, humano fora da pista; HOLD (scroll segue,
  portão fechado, humano ausente, destaque ativo em todo o passo); portão só abre com a linha humana completa;
  rótulos sem sobreposição e fora da coluna de texto (1200/1920 × pt-BR/en-US); janelas de cena até Labs;
  continuidade do Hero ao fim do ClawDex (no respiro fica o ponto);
- **capabilities:** tabela no mid; no story, 18 links e nenhuma tabela; axe no story;
- **diagrams:** `--p` do palco reversível e determinístico (topo/fim);
- **projects:** figura inline medida no static.
