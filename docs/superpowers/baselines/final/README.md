# Fase 2 — Revisão final da branch e fechamento

Data: 2026-10-11. Branch `feat/site-motion-system`. Revisão de toda a diferença da Fase 2 contra a base de runtime
anterior a ela: `47e14c2` (`git diff fa67425 47e14c2 -- src` vazio; ver `e0/README.md`). Nenhum push.

## 1. LCP lab target ≤ 2.0s — EXCEPTION ACCEPTED

Decisão do usuário em 2026-10-11, após o relatório da E8 (`e8/README.md` §3). O orçamento histórico **não foi
alterado**: o alvo laboratorial continua sendo ≤ 2,0 s e continua **não atingido**. `compare-baseline.mjs` segue
saindo com exit 1 pela linha do LCP absoluto; nada foi relaxado para o gate passar.

| Item | Valor |
|---|---|
| E0 (protocolo oficial, mediana de 3) | ~3887 ms |
| Final (protocolo oficial, mediana de 3) | ~3683 ms (−204 ms) |
| Piso sem JS (`--blocked-url-patterns=*.js`, mesma sessão) | ~2488 ms |
| A/B na mesma sessão (5 runs alternados) | E0 3756 ms × Final 3670 ms: sem regressão |
| CLS | 0 → 0 |
| TBT / main thread | 127,5 → 54 ms / 2393 → 1607 ms (melhoraram) |

**Motivo da exceção.** O elemento LCP é o `<h1>` do Hero, texto SSR pintado junto com o FCP; não depende de JS nem
de Reveal. O LCP simulado do Lighthouse soma ao caminho do texto o download e a avaliação dos scripts que chegam antes
do primeiro paint. Com todo o JS bloqueado o piso de HTML + CSS + fontes já é ~2,5 s no perfil Slow 4G. Chegar a
≤ 2,0 s exige intervenção arquitetural (payload HTML/RSC inline de ~280 KB, hidratação, fronteiras client), fora do
escopo da E8 ("nenhuma feature nova") e desta revisão.

**Recomendação.** Abrir uma fase específica de performance (§6). Objetivo de produto futuro: **LCP de campo p75
≤ 2,5 s** — complementar, não substitui nem apaga o alvo laboratorial original.

## 2. Revisão de código (diff `47e14c2..d9fea1e`, 94 arquivos fora de `docs`)

Escopo percorrido: política de motion (`lib/motion/*`, bootstrap inline, store), Reveal/CountUp, InstrumentStage e
adaptadores framer, ScrollProgress/ScrollDriver, header, quatro diagramas, mapa de carreira, matriz de evidências,
seções E7, CSS (`motion`, `instrument`, `sections`, `diagrams`, `tokens`), i18n pt-BR/en-US, dados, testes.

### Achados e classificação

| # | Classe | Achado | Ação |
|---|---|---|---|
| 1 | **MAJOR** | `ScrollProgress`: um `ScrollDriver` montado tarde podia escrever o primeiro valor ainda não medido (`--p: 0.0000`) depois do settle do IntersectionObserver; o callback também lia só `entries[0]`. Sob carga, o diagrama do Atlas ficava **em branco** acima da dobra depois de uma rolagem rápida. Reproduzido 2/24 com 6 páginas concorrentes; surgiu como falha intermitente de `reveal.spec.ts` na rodada desta revisão. | Corrigido: settle repetido no commit que desmonta o driver (nada escreve depois dele) e leitura da última entrada enfileirada. 0/96 no mesmo stress. |
| 2 | MINOR | Header: `aria-current="location"` ficava preso no último item (ex.: `#experiencia`) ao voltar ao Hero; o indicador também. | Corrigido: o observer cobre todas as seções de `<main>`; seções fora do menu (Hero, provas, Além do código) limpam o estado. Teste novo em `header.spec.ts`. |
| 3 | MINOR | Deep link do pillar Produto (`#capacidades-product`, `scroll-margin-top: 27rem`): em viewport curta/deitada o card alvo aterrissava **fora da tela** (1024×500: top 544 px; 844×390: top 544 px). | Corrigido: `clamp(0rem, 100vh - 23rem, 27rem)`. 1440×900 inalterado (linha da matriz e card visíveis); 1024×500 → 244 px; 844×390 → 134 px. Testes novos em `capabilities.spec.ts`. |
| 4 | MINOR | ClawDex vertical (pt-BR): "LEITURA" e "LIVRE" encostados liam como uma palavra ("LEITURALIVRE"). O teste de rótulos tolerava caixas que se tocam. | Corrigido: "livre" abaixo do fim da trilha de leitura; o teste exige folga mínima de 3 px entre rótulos. |
| 5 | MINOR | Labs: a seta `↗` entrava no nome acessível dos links. | `aria-hidden`. |
| 6 | MINOR | Código morto: regra `li[data-narrow]` sem consumidor; comentário do intro mobile citando WAAPI (a implementação é CSS via `data-intro`). | Removida / comentário corrigido. |

Commit: `fix: address final phase 2 review findings`.

### Verificado sem achado

- **Correção / hidratação:** `useSyncExternalStore` com snapshot de servidor fixo (sem mismatch no `aria-pressed`);
  `new Date()` do mapa só no servidor; CountUp parte do valor final no SSR; deep links aterrissam "instant";
  troca de idioma, resize entre breakpoints, `localStorage` bloqueado e tema cobertos por testes e verdes.
- **Motion:** uma engine por propriedade (`translate` = parallax, `rotate` = ambient, `transform` = exit; `--p`:
  scrub no desktop, transição única em mobile/tablet, final em reduced/print/sem JS); loops ambient pausam fora da
  tela e com ambient OFF; nenhum outro `infinite` fora do Hero; reduced desliga reveal, scrub e intro; framer só via
  `next/dynamic` após primeiro scroll/pointer/aproximação; sem leitura de layout em loop (reveal agrupa leituras
  antes das escritas; header mede só na troca de seção).
- **Performance:** client components restritos a header, RevealObserver, MotionToggle, InstrumentStage,
  ScrollProgress e CountUp; listeners e observers com cleanup; nenhuma dependência nova de runtime.
- **Acessibilidade:** nomes acessíveis (pillars, toggle, provas, matriz), figuras com `figcaption` e SVG/rótulos
  `aria-hidden`, matriz como `<table>` com `caption`/`scope`, uma só orientação de diagrama na árvore, skip link,
  landmarks, ordem de foco; operação × engenharia no mapa por estilo de borda (não só cor).
- **Conteúdo (contra o conteúdo anterior à Fase 2):** Atlas — base → 3 clientes e 4 apps → lojas são blocos
  separados, nenhuma aresta cliente → app; ClawDex — humano fora da trilha do agente autoriza a mutação
  (preview → aguardando humano → confirmado → execução); DevBox — o fluxo termina antes da fronteira de produção;
  IA continua "em aprofundamento"; períodos (nov. 2022 – dez. 2024, fev. – ago. 2024, nov. 2024 – mai. 2026,
  jan. 2025 – mar. 2026, mai. 2026 – atual) e provas (4, 3, 300+, DevBox v1.0.0) idênticos aos de `47e14c2`.
- **Código morto:** nenhuma classe CSS órfã nas folhas novas; data attributes sem CSS são ganchos de teste
  (`data-from`, `data-to`, `data-human*`, `data-boundary`). Tokens `--motion-instant`, `--ease-in-out` e
  `--color-pillar-*` não têm consumidor hoje, mas são a escala definida no plano e não emitem CSS: mantidos.

## 3. Percurso visual (motion completo, viewport real, 1440 light e 390 dark)

Hero (L3, instrumento) → provas (L2, trilho) → experiência (L2, mapa) → Atlas (L3) → capacidades (L2, matriz) →
DevBox (L3) → Spark/PDF (L1, respiro) → ClawDex (L3) → Labs → Como penso (L1, editorial) → Sobre (L1, ficha) →
Além do código → CTA (L2, arco do ciclo) → footer. A hierarquia de intensidade bate com a spec e o vocabulário é um
só (hairline, mono uppercase, accent por pilar, desenho por `--p`, nenhum card decorativo novo): lê como **um único
sistema editorial de engenharia**, não como demos independentes. A única inconsistência concreta encontrada no
percurso foi o achado 4.

## 4. Validação após as correções

| Item | Resultado |
|---|---|
| `tsc --noEmit` / `pnpm lint` / `pnpm build` | ok |
| Unit | 34 / 34 |
| E2E (Chromium + WebKit smoke) | **217 / 217**, duas rodadas consecutivas (3 testes novos) |
| `EXPECTED-FAIL` / `test.fail` / `.skip` / `.only` | nenhum |
| `axe-baseline.json` | `[]` (sem allowlist) |
| Console / hidratação (`qa-final`) | sem erro nem aviso |
| `git diff --check` | ok |
| Bundle estático (smoke) | JS gz 230 493 (E8 230 423, +70 B); CSS gz 21 512 (E8 21 506, +6 B) |

Nenhuma mudança no caminho de carregamento (o header já era client; o ScrollDriver continua sob demanda): a bateria
Lighthouse não foi repetida; os números de performance válidos são os da E8.

## 5. Pendências

**Checagens manuais externas (não executadas; exigem pessoa e hardware reais):**

1. NVDA + Chrome real (checklist `e8/manual-checklist.md`).
2. Alto contraste real do Windows. `forced-colors.spec.ts` é evidência complementar, não substituto.

**Dívida técnica:**

1. LCP lab ≤ 2,0 s (exceção aceita, §1) → Fase 3.
2. Payload RSC inline (~280 KB do documento de 475 KB) e FCP +153 ms no A/B → Fase 3.
3. G6: recolocar o link do UniScale quando o domínio voltar (commit separado).
4. Tokens da escala de motion/pilar sem consumidor (§2) — reavaliar se continuarem sem uso.

## 6. Próxima frente (registrada, não iniciada): Fase 3 — Performance Architecture

Investigar redução de payload HTML/RSC inline, custo de hidratação, fronteiras client, dados duplicados enviados ao
cliente, JS necessário para a primeira tela e fontes/CSS críticos. Alvos: **LCP de campo p75 ≤ 2,5 s**; investigar a
viabilidade de **LCP lab ≤ 2,0 s** sem sacrificar o produto. Decisão de abertura: separada, do usuário.

## 7. Gate Final

**GREEN WITH DOCUMENTED LCP EXCEPTION.** O alvo de 2,0 s em laboratório não foi atingido; a exceção está aceita e
registrada acima.
