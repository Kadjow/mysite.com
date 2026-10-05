# E6 e Gate C — Projetos: composição, DevBox, ClawDex, Labs

## O que mudou

- Composição: DevBox (linha inteira) → interlúdio (Spark + PDF Transcribe, sem sombra nem blur, sem accent nem diagrama) → ClawDex (linha inteira) → Labs. O gradiente de tom dos cards saiu: o accent vem do diagrama (DevBox cyan, ClawDex violet).
- `DevboxDiagram`: trilho `inspect → plan → init → up` (ordem real de `built`) e ramo secundário `doctor · fidelity · down · reset` em muted; playhead narrativo percorre o trilho uma vez; fronteira tracejada `produção` que o trilho nunca cruza. Sem terminal, logs ou saídas.
- `ClawdexDiagram`: pistas de leitura (livre) e mutação (`PREVIEW → AGUARDANDO HUMANO → CONFIRMADO → EXECUÇÃO`; en: `WAITING FOR HUMAN`, `CONFIRMED`, `EXECUTE`).
- Labs como lista com hairline (nome · descrição · GitHub); `LabProjectCard` removido. Todos os cards de projeto selecionado ganharam `id` (âncoras da matriz: `#spark`, `#pdfTranscribe`).

## Rulings

1. **ClawDex (correção do plano).** `HUMANO` fica fora da pista do agente (abaixo da linha do agente, acima da pista de mutação); a linha de confirmação desce dele até o portão; o portão só abre depois que ela chega. A etapa `human` foi dividida em nó (0,50–0,56) e linha (0,56–0,65); `gateOpen` começa em 0,65. Não existe aresta agente → portão nem autoaprovação: as únicas arestas que chegam ao portão são `preview>gate` (a mutação em espera) e `human>gate`.
2. **Testes do invariante** (`projects.spec.ts`, com `--p` fixado, sem timing): portão fechado em 0,30 / 0,45 / 0,55 / 0,64; varredura de 0,50 a 0,80: sempre que o portão começou a abrir, a linha humana já chegou; aberto em 0,72.
3. **Geometria por orientação** (vertical não é transposição) e rótulos de estado alternados acima/abaixo da pista para não colidirem; o rótulo "aguardando humano" fica abaixo do portão aberto. Teste novo: rótulos dentro da figura e sem sobreposição em 320/390/768/1024/1440, pt/en, nos três diagramas (Atlas, DevBox, ClawDex).
4. **Estado final.** Todas as etapas terminam em ≤ 1; o teste de estado final cobre DevBox e ClawDex em reduced e sem JS.
5. **Fronteira de produção.** Verificada com `getBBox` nas duas orientações: o trilho termina ≥ 20 unidades antes da fronteira.
6. **G7 (respiro):** teste mede ≥ 900 px (1 viewport) entre o fim do diagrama do DevBox e o início do ClawDex no desktop: o conteúdo do DevBox abaixo do diagrama, o interlúdio com `padding-block: 6rem` e o cabeçalho do card do ClawDex fornecem a distância; ritmo intensidade → calma → intensidade visível em `_projetos-reduce-1440x2600-light-pt-BR.png`. Aprovado.
7. **G4 (faixas):** aprovadas contra a spec (narrativa na ordem; calibrar só dentro de cada arquivo de diagrama).

## Revisão contra o Gate C

Narrativa DevBox (comandos reais, fronteira); fluxo ClawDex com portão humano; ordem semântica no DOM (`preview, waiting, confirmed, execute`) nos dois locales; `--p` fixado; mobile one-shot (vertical); reduced e sem JS no estado final; a11y (figcaption factual, SVG e rótulos `aria-hidden`, uma orientação na árvore); suíte completa: 192 passed (Chromium + WebKit smoke).

## Performance — A/B na mesma sessão (5 runs alternados, medianas) contra E0 (:3300)

| Métrica | E0 | atual | Veredito |
|---|---|---|---|
| TBT | 397 ms | 242 ms | ok (≤ E0 + 50; sessão ruidosa nos dois lados) |
| Main thread | 2302 ms | 1418 ms | melhorou |
| LCP | 3971 ms | 3746 ms | melhorou (alvo absoluto: E8) |
| CLS | 0 | 0 | ok |
| TBTPROXY (trace 4x, mediana de 5) | 731 | 735 | manteve |

Bundle estático (gz): JS 230,4 KB (E0 245,1; −14,7 KB), CSS 22,5 KB (E0 17,2; +5,3 KB). `ab-same-session.json`, `static-bundle.json`.

## Capturas

`clawdex-desktop-light-pt-p0.3|0.6|1.png`, `devbox-desktop-light-pt-p0.3|0.6|1.png`, `clawdex-mobile-dark-en.png`, `devbox-mobile-light-pt.png`, `_projetos-reduce-*` (composição).
