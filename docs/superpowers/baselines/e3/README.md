# E3 — Provas, mapa temporal, header

Validação contra a spec §4.1, §4.2 e §4.13. Capturas de viewport (sem screenshot de elemento, para não disparar a saída do Hero).

## O que mudou

- `src/data/career.ts`, `src/lib/pack-lanes.ts`, `src/lib/format-period.ts`: dados reais de carreira, empacotamento de trilhas (meses inclusivos) e períodos derivados. As strings `period` saíram do i18n; a equivalência com as strings antigas foi provada (fase A: comparando com o i18n vivo, antes da remoção) e congelada em `tests/unit/format-period.test.ts`.
- `CareerMap` (`src/components/diagrams/career-map.tsx`, `src/styles/sections.css`): gantt horizontal (md+) e eixo vertical com trilhas em colunas (base), mesmo DOM, alternância só por CSS.
- Trilho de provas (`proof-rail`) no lugar dos 4 cards (`metric-card.tsx` removido), cada prova é um link com destino real.
- Header: indicador de seção ativa (`aria-current="location"` + hairline), medido só na troca de seção.

## Rulings (correções ao plano)

1. **Mobile em 320px.** O plano usava `--col: 9.5rem` × 2 trilhas + 2.75rem de padding (348px). Agora as colunas são `calc(100% / var(--lanes) - 0.5rem)` do container. Verificado 320/390 (`career-map.spec.ts`, 20 casos pt/en).
2. **Barras curtas (UNIGUAÇU ~6 meses, Marcondes 7).** O texto de uma barra-link nunca trunca nem some. A barra é um container (`container-type: inline-size`) e, abaixo de 9.5rem, o rótulo passa para fora da barra, na margem reservada do mapa: acima para a primeira trilha, abaixo para as demais, ancorado ao lado livre (a barra atual termina em "agora": ancora à direita). Mobile quebra linha dentro da coluna. Teste de não-sobreposição (texto × texto, texto × barra, barra × barra), texto dentro do mapa, sem corte, em 320/390/768/1024/1440 × pt/en.
3. **Nomes das barras.** Nomes próprios curtos (`experience.map.names`: Go Coffee, Marcondes, Atlas, Slingui, UNIGUAÇU); os nomes completos continuam nos cards. O nome acessível da barra é "nome + período".
4. **Rótulo "atual" separado.** Omitido: o período já termina em "atual/present" (texto) e a barra é cyan com ponta aberta até "agora". Evita duplicar a palavra para leitores de tela.
5. **Cyan em gráfico.** `--pillar-web` (≥ 3:1 no light), não `--accent`, para barra atual, hairline das provas e indicador do header.
6. **Playhead do mapa.** O plano animava `left` (layout). Agora é um elemento de largura total com `translate` (-100% → 0), recortado por `overflow: clip`.
7. **Header em mobile (teste).** `click()` do Playwright rola a página sob o header sticky; o teste do sheet usa teclado e `isMobile`.

## Decisões G (validação visual)

- **G5:** trilha de formação fora (padrão da spec).
- **G7 (provas):** trilho assimétrico `1.35fr 1fr 1fr 1fr` aprovado: o primeiro valor ("4 apps publicados") ganha peso sem criar hierarquia falsa; mobile 2×2 com hairlines.

## Evidência

- `_proof_rail-full-*`: trilho de provas (1440 light pt, 1440 dark en, 768, 390).
- `_experiencia-full-*`: mapa temporal (1440 light pt, 1440 dark en, 768, 390 topo e fundo, 320 dark).
- Testes: unit 30/30; E2E `career-map` (20), `header` (5); suíte completa 157 passed.
