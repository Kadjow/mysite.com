# E5 e Gate B (E3 + E4 + E5)

## E5 — modelo de evidências e matriz

- `src/data/evidence.ts`: capacidades, fontes e relações tipadas (18). Matriz `<table>` (md+) e tags (base) derivadas dos mesmos dados; alternância só por `display:none`. `strings capabilities.*.evidence` removidas do i18n.
- **Equivalência provada em `tests/unit/evidence.test.ts` fase A** (dados × i18n vivo, nos dois locales) antes da remoção; a fase B congela os valores.
- Cabeçalhos de coluna são links quando a fonte tem âncora (Spark e PDF Transcribe ganharam `id` nos cards). Hover/foco de coluna acende os pontos com o accent da linha (`:has` com listas explícitas, sem `:is()`). IA: linha tracejada + rótulo "em aprofundamento" + violet.
- **Rulings:** (1) `tabIndex` nos cabeçalhos sem âncora removido (pararia o foco em algo sem ação); (2) o pillar Produto cai no card `#capacidades-product`; em md+ `scroll-margin-top: 27rem` deixa a linha destacada da matriz visível junto do card (`deeplink-capacidades-product.png`; testado); (3) regras de print para linhas da matriz e texto do mapa (não ficam escondidas em `pending`).
- **G8:** cards de capacidade mantidos; em md+ a evidência deles é omitida (a matriz a substitui), o que já os deixa mais leves. Aprovado em `_capacidades-full-*`.

## Correções do Gate B

1. `ScrollProgress`: ao sair da faixa o valor de `--p` assenta no extremo por onde saiu (acima = 1, abaixo = 0). Rolagem rápida deixava o diagrama a meio caminho (E2E novo; antes falhava `reveal.spec` de forma intermitente).
2. `RevealObserver`: leituras de posição em lote antes das escritas de `data-reveal`. Com 30+ elementos, intercalar leitura e escrita forçava recálculo completo por elemento.

## Revisão contra o Gate B

Hierarquia Hero → provas → experiência (mapa) → Atlas → capacidades → projetos (`screens/pt-BR-light-1440.jpg`). Vocabulário do dial não se repete: o mapa usa eixo e barras, o Atlas nós e conectores, a matriz pontos. Mapa com sobreposições reais (2 trilhas). Atlas só com fatos agregados. Matriz com 18 relações. Accents contextuais (emerald no Atlas, vários accents só na matriz). 320–1440, pt/en, light/dark, sem JS, reduced, axe e overflow cobertos pelos specs (suíte: 175 passed).

## Performance — A/B na mesma sessão (Lighthouse alternado, 5 runs, medianas) contra a build E0 (:3300)

| Métrica | E0 | atual | Veredito |
|---|---|---|---|
| TBT | 72 ms | 51 ms | ok (≤ E0 + 50) |
| Main thread | 1702 ms | 1324 ms | melhorou (≤ E0 × 1,1) |
| LCP | 3785 ms | 3633 ms | melhorou (alvo absoluto 2,0 s: pendência da E8) |
| CLS | 0 | 0 | ok |
| TBTPROXY (trace 4x, mediana de 5) | 843 | 716 | melhorou |

`ab-same-session-final.json` (pós-correção). Antes da correção 2: `ab-same-session.json` / `-2.json` (TBT mediano E0 51/56 × 95/58; TBTPROXY 691/719 × 641/720), com runs isolados de TBT > 1000 ms na versão nova.

Protocolo oficial (3 runs, `summary.json`): JS gz 169,8 KB (E0 205,6; −35,8 KB), CSS gz 22,7 KB (E0 17,3; +5,3 KB ≤ +8), DOM 1500 (E0 990). TBT/main thread dessa sessão não são comparáveis com o histórico (ambiente ruidoso, ver `e2/README.md`); o veredito vem do A/B.
