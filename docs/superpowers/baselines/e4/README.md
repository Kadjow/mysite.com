# E4 — DiagramFigure, `--p`, ScrollProgress e Atlas

Validação contra a spec §4.3, §6.9 e §6.11. Capturas de viewport.

## O que mudou

- `DiagramFigure` (server): `figure.diagram > .diagram-scrub > .diagram-canvas[data-reveal]` + `figcaption.sr-only` (equivalente textual; SVG e rótulos HTML em `aria-hidden`).
- `--p` registrado com `@property` (`initial-value: 1`): o estado final é o padrão. Três motores: desktop + motion full = scroll (`ScrollProgress`); mobile/tablet + full = transição CSS 0 → 1 uma vez por in-view; reduced/sem JS/print = 1.
- `ScrollProgress` (client, **sem framer**) só decide *quando* assinar o scroll (matchMedia desktop, política, IntersectionObserver com folga de 20%). O adaptador framer (`scroll-driver.tsx`, `useScroll` + `useMotionValueEvent`) é carregado com `next/dynamic` só quando o diagrama está perto do viewport no desktop com motion full. Nenhuma leitura de layout no load.
- `AtlasDiagram`: só fatos agregados.

## Rulings

1. **Sem aresta `group → apps`.** O plano ligava os 3 clientes ao bloco "4 apps"; essa relação não existe nos fatos. O diagrama tem blocos agregados separados: `1 base → 3 clientes white label`; `4 apps publicados → Play Store · App Store`; e um trilho próprio de pipeline (`build → testes → distribuição`, `CodeMagic · GitHub Actions`). Cada aresta carrega `data-from`/`data-to`, e o E2E afirma a lista exata de arestas e que **nenhuma** chega ao bloco de apps vinda da base ou de clientes (só saem dele, para as lojas), nas duas orientações.
2. **Retorno ao estado anterior do `--p` no desktop.** O plano removia `--p` do wrapper quando o diagrama saía da tela (o diagrama voltaria a 0 ao rolar para depois dele). Agora o último valor permanece (rolou além = final) e só é removido quando o scrub termina (resize < 1024px, reduced). O wrapper `[data-scrub]` segura `--p: 0` até o driver escrever o primeiro valor, sem flash do estado final.
3. **Geometria por orientação.** O vertical não é transposição do horizontal: rótulos HTML podem passar da caixa em uma transposição; layouts explícitos por orientação, com `data-align` (start/center/end), cabem em 250px.
4. **Estágios de `--p` sempre terminam em ≤ 1** (bug encontrado na captura: o último passo do pipeline ficava a 17%); E2E novo afirma que em `--p = 1` todo nó, aresta e rótulo está inteiro.
5. **Rótulo `mobile` em emerald** (spec §4.3): omitido. Não há referente real para uma etiqueta "mobile" e emerald como texto não alcança 4.5:1; o emerald fica no nó-base, nos ramos e nos nós de cliente (gráficos ≥ 3:1).
6. **"Settle".** O overshoot do spring `settle` não é reproduzível quando `--p` vem do scroll; os nós usam `scale 0.6 → 1` + opacity ligados a `--s`. Documentado.
7. **G4 (faixas de `--p`)**: aprovadas contra a spec: base → ramos → clientes → bloco de apps → lojas → pipeline, nesta ordem narrativa; calibrar só em `atlas-diagram.tsx`.

## Evidência

- `atlas-desktop-light-pt-p0.25|0.5|0.75|1.png`, `atlas-desktop-dark-en-p1.png`, `atlas-tablet-dark-pt.png` (horizontal one-shot), `atlas-mobile-light-pt.png` (vertical).
- Testes: `tests/e2e/diagrams.spec.ts` (8). Suíte completa Chromium + WebKit smoke: 165 passed. Unit: 30.
- Performance: medida no Gate B (E3 + E4 + E5), A/B na mesma sessão contra a E0.
