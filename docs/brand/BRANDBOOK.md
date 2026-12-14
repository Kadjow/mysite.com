# Brandbook — DAG · Diogo Arthur Gulhak

Fonte da verdade das cores: `src/styles/tokens.css`. Este documento explica o porquê; os valores vivem lá.
Contraste é verificado em `tests/unit/contrast.test.ts` (`pnpm test:unit`) — qualquer token novo de texto ou gráfico entra no teste.

## Essência

- **Quem:** engenheiro de software web e mobile, orientado a produto.
- **Promessa:** produto que chega em produção e continua evoluindo depois.
- **Tom:** técnico, direto, calmo. Mostra evidência (números, diagramas, releases), não adjetivo.
- **Evitar:** linguagem de agência, hype de IA, "apaixonado por tecnologia", emojis no corpo do texto.

## Marca

- **Monograma:** `DAG` em círculo. Usado no header e como favicon.
- **Nome por extenso:** "Diogo Arthur Gulhak" no hero; "Diogo Gulhak" em espaços curtos.
- **Assinatura:** "Software Engineer · Web & Mobile".

## Cor

### Dark — "navy ink" (padrão de apresentação)

Preto azulado, não cinza e não marrom. Tudo no matiz 250–262; superfícies sobem em luminosidade **e** croma, então os cards leem como azul mais fundo, não como cinza.

| Papel | Token | Valor |
|---|---|---|
| Fundo | `--background` | `oklch(0.145 0.024 258)` |
| Card / popover | `--card` | `oklch(0.185 0.032 258)` |
| Superfície elevada | `--muted`, `--secondary` | `oklch(0.23 0.038 258)` |
| Texto | `--foreground` | `oklch(0.955 0.01 250)` — branco frio, nunca `#fff` |
| Texto secundário | `--muted-foreground` | `oklch(0.76 0.03 252)` |
| Borda | `--border` | `oklch(0.82 0.05 255 / 0.12)` — borda azulada translúcida |
| Acento | `--accent` | `oklch(0.79 0.122 190)` — teal |
| Brilho do topo | `--top-glow` | `oklch(0.62 0.15 255 / 0.16)` — atmosfera azul |

### Light — "papel"

Creme quente (matiz 85) com tinta azul-marinho (matiz 248) no texto e no primário. O navy é o elo entre os dois modos: no light ele é a tinta, no dark é o papel.

### Acento e pilares

- **Teal (190)** é a única cor de ação/destaque nos dois modos: anel de foco, arco do hero, links ativos, gráfico principal. Não usar teal como fundo grande.
- **Pilares** (diagramas e matriz de capacidades): web = teal, mobile = verde 160, produto = âmbar 70–78, IA = violeta 295. Cada um precisa de ≥ 3:1 contra fundo e card.
- **Azul (250)** é reservado para atmosfera (glow) e para `--chart-3`. Não usar azul saturado em texto sobre o fundo navy.

## Tipografia

| Uso | Fonte | Variável |
|---|---|---|
| Interface e corpo | Manrope | `--font-manrope` |
| Display editorial (citações, destaques) | Fraunces, `SOFT 80` | `--font-display` / `.display-title` |
| Rótulos técnicos, eyebrows de diagrama, métricas | Geist Mono | `--font-geist-mono` |

- **Eyebrow:** `.eyebrow` — caixa alta, `tracking 0.28em`, `text-xs`, cor `muted-foreground`.
- Títulos em Manrope com tracking negativo leve; Fraunces só onde a voz é pessoal (citação no "Sobre").

## Forma e profundidade

- **Raio base:** `--radius: 1.4rem`. Pílulas (`rounded-full`) para botões, tags e navegação.
- **Cards:** `.surface-card` — borda translúcida, card a 78%, blur e `--shadow-card`. No dark as sombras são azul-quase-preto (`oklch(0.06 0.03 262)`), não preto puro.
- **Borda de destaque:** `.mesh-border` — gradiente teal → transparente → texto 12%.

## Acessibilidade (inegociável)

- Texto ≥ 4.5:1 em todas as superfícies; gráficos informativos e foco ≥ 3:1 (WCAG 1.4.3 / 1.4.11).
- `forced-colors` e `prefers-reduced-motion` têm testes e2e próprios — não quebrar.
- Skip link visível no foco.

## Ao mudar a paleta

1. Editar só `src/styles/tokens.css` (evitar cor hardcoded em componente; a exceção atual é o glow do topo em `src/app/page.tsx`).
2. `pnpm test:unit` — contraste.
3. Conferir dark e light em 1440 e 390.
4. Atualizar este documento.
