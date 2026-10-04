# Fase 2 — Motion & Visual System · Design Spec

- **Data:** 2026-10-04
- **Branch:** `feat/site-motion-system` (base: `feat/site-profissional-v2` @ `fa67425`)
- **Status:** especificação aprovada seção a seção; nenhuma implementação neste documento.
- **Referência visual:** https://animejs.com/ — referência de **linguagem** (contraste, ritmo, instrumentação, grid, labels mono, linhas, stagger, scroll-sync), **não** de paleta nem de stack.

---

## 0. Objetivo e princípios

Dar ao portfólio uma linguagem visual e de motion própria, técnica e editorial, com **impacto alto nos momentos certos e calma no resto**.

Princípios inegociáveis:

1. **Tudo que parece técnico representa algo real.** Nenhuma telemetria fictícia: sem versões, coordenadas, `prod`, percentuais ou contadores decorativos. Label sem referente real não entra.
2. **Motion nunca é condição para o conteúdo existir.** Sem JS, com erro de bundle, falha de hidratação ou reduced motion, todo o conteúdo fica visível e estático.
3. **Uma engine de motion (framer-motion), SVG semântico e CSS performático.** Sem Anime.js, sem Three.js. Se o protótipo do Hero esbarrar numa limitação concreta do framer-motion, ela é documentada antes de propor qualquer dependência nova.
4. **Scroll nativo.** Sem pin, sem scroll hijacking, sem biblioteca de smooth scroll.
5. **Intensidade alta só em poucos momentos.** Depois de um momento intenso, a página devolve espaço e calma para a leitura.
6. **Regras de composição são princípios, não fórmulas.** Elas guiam decisões; a narrativa tem prioridade quando há conflito justificado.

---

## 1. Direção de arte e linguagem visual

### 1.1 Conceito

"Instrumento de engenharia": a página é um painel técnico calibrado. Muito respiro, tipografia forte, grafismo de 1px (hairlines, ticks, pontos). Cor como sinal, não decoração.

A Fase 2 **pode** introduzir assimetria controlada, composições menos baseadas em cards e reenquadramentos, quando isso fortalecer a direção. Componentes e identidade existentes são preservados quando fizer sentido. Não é um redesign arbitrário.

### 1.2 Cor (em `src/styles/tokens.css`, OKLCH, temas light e dark)

- **Cyan continua sendo a assinatura.** No código ele é `--accent` (`--primary` é navy/off-white). Os nomes atuais dos tokens se mantêm.
- **Neutros dark:** saem do azul frio (hue 255) para um **charcoal quente** (hue ~60, chroma ≤ 0.008; L ≈ 0.17 / 0.21 / 0.25 para background / card / muted). Nada de preto puro.
- **Neutros light:** já são bone (hue 95). O background vai para ~0.975 e os cards ficam levemente mais quentes. Nada de branco puro.
- **Novos tokens `--pillar-*`**, ajustados por tema:

  | Token | Cor | Valor inicial (dark é ajustado) |
  |---|---|---|
  | `--pillar-web` | alias de `--accent` (cyan) | — |
  | `--pillar-mobile` | emerald | ~`0.73 0.13 160` |
  | `--pillar-product` | amber | ~`0.80 0.13 78` |
  | `--pillar-ai` | violet | ~`0.70 0.14 295` |

- **Princípio de uso (não fórmula):**
  - Cyan é o estado visual dominante. Os outros pillars aparecem como **sinais contextuais**: Hero, nós e labels do instrumento, estados ativos, capacidades, Atlas/mobile, ClawDex/IA, indicadores.
  - Em geral, um accent não-cyan dominante por contexto. Combinar dois ou mais accents é válido quando a visualização explica uma relação (por exemplo, a matriz de capacidades).
  - Não copiar o vermelho, o laranja nem o verde do Anime.js.
  - **Restrição (G1/E1b):** no light theme, `--pillar-product` **não pode** ser gráfico informativo diretamente sobre `--muted` (~2.97:1 < 3:1; 3.22:1 sobre background). Nesse contexto: usar superfície background/card, ou calcular uma variante com contraste ≥ 3:1.
- Os glows radiais do `body` e do Hero são **reduzidos**: o grafismo de linha substitui o blur. O `backdrop-blur-xl` sai onde não há conteúdo atrás.

### 1.3 Tipografia (sem fontes novas)

- **Manrope:** headlines e corpo, como hoje.
- **Geist Mono**, com papel estrutural: eyebrows, índices, labels de diagrama, estados reais, metadados. Uppercase, tracking ~0.16em, 11–12px, **mínimo de 11px**.
- **Fraunces** (`.display-title`): só citações editoriais (About e learnings dos projetos).

### 1.4 Vocabulário gráfico (reutilizado em toda a página)

1. **Grid de pontos:** CSS `radial-gradient`, pitch de 24px, com máscara de fade.
2. **Graduação/ticks:** hairlines com marcações.
3. **Nós:** círculos de 5–6px com halo.
4. **Conectores:** linhas SVG de 1px desenhadas.
5. **Labels mono:** apenas para estados e conceitos reais.
6. **Playhead:** marcador narrativo que percorre um fluxo para explicá-lo. **Nunca** indica estado real.

O dial do Hero **não se repete** ao longo da página: ele **se decompõe**, e cada seção herda peças desse vocabulário aplicadas ao próprio conteúdo real.

---

## 2. Motion system

### 2.1 Tokens

| Token | Valor | Uso |
|---|---|---|
| `instant` | 120ms | cor, foco, hover de texto |
| `quick` | 200ms | mudança de estado de UI |
| `base` | 400ms | itens pequenos, nós, labels |
| `reveal` | 600ms | blocos de seção |
| `draw` | 900–1200ms | desenho de linhas (escala com o comprimento) |
| `intro` | ~1.6s | timeline total do intro do Hero |
| `ambient` | 10–16s | ciclos ambiente do Hero |
| `orbit` | ~120s/volta | rotação da graduação |

**Easings** (só três):
- `out` = `cubic-bezier(0.22, 1, 0.36, 1)`: entradas.
- `inOut` = `cubic-bezier(0.65, 0, 0.35, 1)`: Transform e mudanças estruturais.
- `linear`: ambiente e tudo que é ligado ao scroll.

**Springs** (só dois, aplicados via framer nos adaptadores de input):
- `respond`: stiffness 170 / damping 26. Pointer e hover.
- `settle`: stiffness 120 / damping 18. Nós assentando, com overshoot leve. Em CSS, aproximado por um easing equivalente.

O scroll **não** recebe spring, exceto uma suavização leve na rotação de saída do Hero.

**Stagger:**
- Listas: 50ms por item, teto de 300ms (200ms no mobile).
- Ticks: ~6ms por tick.
- Grid de pontos: por distância a partir de uma origem com significado, teto de 500ms.

**Distâncias:**
- Translate de entrada: 16px no desktop, 12px no mobile, máximo de 24px.
- Escala mínima de entrada: 0.96.
- **Nunca animar** `filter: blur`, propriedades de layout ou sombras grandes.

### 2.2 Níveis de intensidade

| Nível | Primitivas | Onde |
|---|---|---|
| L0 Estático | — | reduced motion, conteúdo base |
| L1 Calmo (padrão) | Reveal + Respond | maioria das seções |
| L2 Acento | + Connect | provas, mapa temporal, capacidades, CTA |
| L3 Cinematográfico | + Transform + scroll-sync | Hero, Atlas, DevBox, ClawDex |

Heurística, não fórmula: evitar dois L3 no mesmo viewport e espaçar os L3 (~2 viewports). O princípio real: **depois de um momento intenso, devolver espaço e calma para a leitura.**

### 2.3 Primitivas

- **Reveal:** conteúdo entrando. Opacity 0→1 + y 16→0, `reveal`, `out`, dispara uma vez. Variantes: bloco e lista com stagger. **Não quebra texto** em caracteres ou palavras. **Implementado em CSS** (ver §6.5).
- **Connect:** relações reais aparecendo. Linha desenhada (`stroke-dashoffset`), nó entra depois que a linha chega, e pulsos podem usar `offset-path`. Só conecta coisas que de fato se relacionam.
- **Transform:** uma estrutura muda de estado (dial na saída, base white label se dividindo, portão do ClawDex). `inOut`, entre `base` e `draw`.
- **Respond:** feedback ao usuário (hover, foco, pointer). Parallax máximo de 6px, só com `(hover: hover) and (pointer: fine)`. **O foco sempre tem indicação que não depende de motion** (o ring atual).

### 2.4 Scroll-sync

- Só `transform` e `opacity`, derivados de uma variável de progresso (§6.9).
- Só nos momentos L3 e na saída do Hero.
- Desktop apenas, exceto a saída do Hero, que é simplificada nas outras faixas.
- `scroll-behavior: smooth` fica **desligado sob reduced motion** (hoje está sempre ligado; é um bug a corrigir).

### 2.5 Ambiente

- **Somente o Hero tem movimento ambiente** hoje. Qualquer loop ambiente futuro segue a mesma política (§2.7).
- Implementado com CSS keyframes, pausado fora do viewport e só ativo com `html[data-ambient="on"]`.
- Amplitude mínima: se for percebido como movimento em menos de ~3s de olhar, está forte demais.

### 2.6 Mobile

- **Sem Respond em elementos não interativos.** Elementos puramente visuais não reagem ao toque. Elementos interativos (links, botões, chips) dão feedback de tap, foco, seleção e expansão.
- L3 abaixo de 1024px viram **timelines one-shot por in-view**. A exceção é a saída do Hero, simplificada para escala e opacity.
- Distâncias e staggers menores (ver §2.1).

### 2.7 Política única de motion

**Entradas:**
- `S` = `prefers-reduced-motion: reduce` do sistema, lido ao vivo.
- `U` = preferência salva de ambiente (`"on"` | `"off"` | ausente).

**Política:**
- `reduced = S`
- `ambient = U ?? (S ? "off" : "on")`

**Publicação** (fonte única de verdade em runtime): `<html data-js data-motion="full|reduced" data-ambient="on|off">`.

**Consumidores** (todos leem a política, nenhum lê o sistema diretamente):
- **CSS de intro, Reveal, Connect e diagramas:** só animam sob `html[data-js][data-motion="full"]`.
- **CSS ambiente:** só roda sob `html[data-ambient="on"]`. O padrão é parado.
- **Adaptadores de scroll e pointer:** `useMotionPolicy().reduced`; quando verdadeiro, as transformações ficam na identidade.

**Mudança de `S` com a página aberta:**
- O store troca `data-motion`.
- Intro, Reveal ou diagrama em andamento vão direto ao estado final.
- Transformações de scroll voltam à identidade.
- O parallax zera sem spring.
- O ambiente só segue a mudança se `U` estiver ausente. Escolha explícita do usuário prevalece.

**Conflito:** com `U = "on"` e `S = reduce`, o ambiente roda (escolha explícita), mas intro, scroll-sync e parallax continuam desligados.

**Ambient motion e reduced motion são eixos distintos:**
- `MOTION OFF` = sem movimento automático contínuo. Transições provocadas pelo usuário (hover, foco, clique, navegação, expansão) e o intro one-shot continuam.
- `reduced` = sem movimento em geral, exceto crossfades ≤150ms em trocas de estado.

---

## 3. Hero

### 3.1 Conceito

O instrumento representa **o ciclo de trabalho** expresso no título ("chegam em produção e continuam evoluindo"): `ideia → build → release → evolução`, aplicado a Web, Mobile, Produto e IA, operado pela pessoa no centro.

### 3.2 Anatomia e significado

| Elemento | Representa |
|---|---|
| 4 arcos de fase | `ideia → build → release → evolução` |
| Seta de fechamento (evolução → ideia) | a evolução gera a próxima ideia; o ciclo não termina no deploy |
| 4 ticks maiores | as fronteiras reais entre as fases |
| Ticks menores | **graduação visual do ciclo**: ritmo e precisão gráfica, **sem significado de medição**. Derivados das fases: 4 × 12 = 48 (lg+), 4 × 6 = 24 (base). Sem números, unidades ou percentuais |
| Playhead do ciclo | **playhead narrativo**: percorre as fases para explicar o processo. **Não** representa o estado atual de nada |
| 4 nós de pillar | os domínios onde o ciclo se aplica. **São links reais** para a evidência de cada um |
| Foto | quem opera o ciclo: núcleo estável |
| Campo de pontos | textura de fundo, sem leitura semântica |

**Destinos dos pillars:**
- Web → `#uniguacu`
- Mobile → `#atlas`
- Produto → `#capacidades-product` (linha da matriz destacada via `:target`)
- IA → `#clawdex` (**hoje inexistente; precisa ser criado**)

**Labels de fase no i18n:**
- pt-BR: `ideia · build · release · evolução`, com os termos em inglês em `<span lang="en">`.
- en-US: `idea · build · release · evolve`.

### 3.3 Camadas e movimento (de baixo para cima)

| # | Camada | Ambiente |
|---|---|---|
| 0 | Campo de pontos | nenhum |
| 1 | Graduação | **única que gira**: ~120s por volta |
| 2 | Arcos, ticks maiores e seta | fixos; são o significado |
| 3 | Playhead + rastro curto | percorre o ciclo em ~12s; a fase sob ele realça (arco em cyan, label com opacidade total) |
| 4 | Nós de pillar | **posição fixa**; o halo do pillar ativo respira |
| 5 | Foto | estável: sem rotação nem pulso |
| 6 | Labels (HTML) | sempre na vertical; só a opacidade muda |

Evitar qualquer leitura de spinner, radar ou HUD de jogo. As velocidades diferentes entre camadas é que dão a sensação de "vivo".

**Ciclo de pillars:**
- Um pillar ativo por vez, num período de **16s**. É propositalmente diferente dos 12s do playhead, para não sugerir que domínio = fase.
- **Só o nó, o halo e o label** do pillar ativo recebem o accent dele. Nada mais é recolorido; o cyan continua dominante.
- Hover ou foco num pillar fixa aquele pillar como ativo.

### 3.4 Foto

- Recorte circular com ~56% do diâmetro, hairline interna de 1px e ~8% de respiro até os arcos.
- `object-position` ajustado para o recorte.
- **Visível desde o primeiro paint** (candidata a LCP): só recebe scale 0.98→1, nunca opacity 0.

### 3.5 Intro (~1.6s, CSS)

| t (s) | Evento |
|---|---|
| 0.00 | Headline, subtítulo, CTAs e foto **já visíveis** |
| 0.00–0.30 | Campo de pontos: opacity 0→1 |
| 0.10–0.80 | Graduação: ticks em stagger horário a partir do topo |
| 0.30–1.10 | Arcos desenhados em sequência ideia→build→release→evolução (~300ms cada, sobrepostos) |
| 0.45–1.20 | Cada label de fase aparece quando o arco dela termina |
| 1.05–1.45 | Nós de pillar assentam (80ms entre si) e os labels aparecem |
| 1.30–1.60 | Seta de fechamento desenhada; o playhead nasce em "ideia" e o ambiente começa (se `ambient = on`) |

### 3.6 Pointer (somente `(hover: hover) and (pointer: fine)`)

- Parallax por profundidade, máximo de 6px:
  - pontos: 0
  - graduação: 2px
  - arcos: 3px
  - nós: 5px
  - foto: 0
- Spring `respond`; volta ao centro quando o pointer sai.
- Hover ou foco num pillar: o halo acende e uma hairline desenha do nó até a borda da foto (Connect real: domínio ↔ pessoa).

### 3.7 Saída pelo scroll (sem pin)

Progresso calculado do topo do Hero até ele sair do viewport:

| Progresso | Efeito |
|---|---|
| 0→100% | Camadas 1–3 giram 0→~24° (suavização leve); o instrumento escala 1→0.92 |
| 0→60% | Labels e nós: opacity 1→0 (saem antes de ficarem tortos) |
| 0→100% | Graduação e pontos: opacity 1→0.3 |
| 40→100% | **Handoff:** conector vertical de 1px desenha da base do dial até o vão antes da seção de provas (só desktop) |

- Headline e conteúdo **não recebem transform nenhum**.
- O conector não mede a geometria da seção seguinte (acoplamento só visual).

### 3.8 Faixas

- **Desktop (≥1024):**
  - grid assimétrico 1.1fr / 0.9fr;
  - instrumento com ~34rem, podendo sangrar ~2rem além do container à direita, **contida em um wrapper do próprio Hero** marcado com `data-bleed`;
  - comportamento completo.
- **Tablet (768–1023):**
  - 2 colunas 1fr / 0.85fr, instrumento ~22rem;
  - labels flutuantes;
  - parallax só com pointer fine;
  - saída com rotação e escala, sem handoff;
  - ambiente completo.
- **Mobile (<768):**
  - texto primeiro, instrumento depois, com `min(84vw, 22rem)`;
  - 24 ticks;
  - **pillars também viram chips-link** abaixo do instrumento (alvo de 44px); os nós continuam no dial, sem label;
  - intro por in-view; o playhead percorre o ciclo uma vez e **para em evolução**;
  - ambiente: só a graduação;
  - saída com escala e opacity;
  - sem Respond no instrumento.
- **Viewport baixo** (`max-height: 500px`): instrumento menor e sem handoff.

### 3.9 Reduced motion e sem JS

- **Reduced:**
  - estado final estático, com tudo desenhado e o playhead em "evolução";
  - nenhum pillar ativo (todos muted equivalentes);
  - sem rotação nem saída;
  - hover ou foco no pillar muda só a cor.
- **Sem JS:** o mesmo estado final estático (sem `data-js`, o CSS não anima). Sem ambiente. O toggle fica oculto, porque não há o que pausar.

### 3.10 Controle `MOTION`

- **Semântica:**
  - `<button type="button" aria-pressed="true|false">`;
  - nome acessível vindo do i18n ("Animação ambiente" / "Ambient motion");
  - texto visível com o estado em palavra (`MOTION ● ON` / `MOTION ○ OFF`). O dot é redundante, nunca o único sinal.
- **Visual:**
  - Geist Mono, uppercase, 11px, hairline;
  - status dot cyan quando ligado e muted quando desligado;
  - parece parte do instrumento, mas é claramente acionável.
- **Alvo:** ~44×44 CSS px com padding invisível. É **decisão de produto do design system** (conforto), não um limiar de conformidade; vale para todos os controles pequenos.
- **Posição:** junto à base do instrumento. No mobile, abaixo dos chips.
- **Comportamento:**
  - Desligar pausa imediatamente todo `[data-ambient-loop]` (`animation-play-state: paused`): rotação, playhead, ciclo de pillar, pulsos.
  - **Congela no frame atual**, sem reset.
  - A preferência é **global** (`localStorage`) e vale para qualquer ambiente futuro do site.
- **Primeira visita:** reduced motion no sistema ⇒ começa em OFF. Resolvido **antes do primeiro paint** (§6.4), então o ambiente nunca dispara antes de a política ser conhecida.
- **Atende WCAG 2.2.2 (Pause, Stop, Hide).** Deixar o ambiente parar sozinho depois de N segundos **não** é usado como substituto.

### 3.11 Estrutura DOM/SVG

```
<figure class="hero-instrument" aria-labelledby="instrument-caption">
  <div data-stage data-bleed>                       ← InstrumentStage (client): --exit, --px, --py, pausa por inView
    <div class="layer dot-field" aria-hidden />       ← CSS
    <div class="layer" data-layer="graduation" data-ambient-loop><svg aria-hidden>…ticks…</svg></div>
    <div class="layer" data-layer="phases"><svg aria-hidden>4 <path pathLength="1"/> + major ticks + seta</svg></div>
    <div class="layer" data-layer="playhead" data-ambient-loop><svg aria-hidden>…</svg></div>
    <div class="layer" data-layer="pillars"><svg aria-hidden>nós + halos + linhas de hover</svg></div>
    <div class="instrument-photo"><Image …/></div>
    <ol class="phase-labels" aria-hidden="true">…</ol>       ← HTML posicionado em %
    <ul class="pillar-links">4 × <a href="#…">…</a></ul>     ← labels flutuantes (md+) / chips (base)
    <MotionToggle />
  </div>
  <figcaption id="instrument-caption" class="sr-only">…</figcaption>
</figure>
```

- **Cada camada com ambiente ou parallax é um wrapper HTML com o próprio `<svg>`.** O wrapper é que recebe o `transform`, para ser composto de verdade (transform em elemento SVG interno não é composto no Chrome).
- O SVG é gerado no servidor a partir da geometria declarativa (§6.8).

### 3.12 Acessibilidade do instrumento

- SVGs e labels de fase ficam `aria-hidden`. A `figcaption` sr-only (traduzida) descreve o conceito: "Ciclo de trabalho: ideia, build, release e evolução, aplicado a web, mobile, produto e IA."
- Pillars são `<a>` reais com nome completo ("Mobile — ver experiência na Atlas"). Ficam na ordem de tab depois dos CTAs, com o ring de foco atual.
- Labels de pillar **nunca desaparecem**, porque são controles (§5.4).
- Texto legível com contraste ≥4.5:1 em repouso. O escurecimento se aplica só a gráficos.
- Nada pisca mais de 3 vezes por segundo.

---

## 4. Comportamento por seção

**Ritmo:**
- Hero **L3**
- Provas L2
- Experiência: mapa temporal L2 → **Atlas L3** → demais L1
- Capacidades L2
- Projetos: **DevBox L3** → interlúdio L1 → **ClawDex L3** → Labs L1
- Como penso L1 → Sobre L1 → Comunidade L1
- CTA L2

### 4.1 Provas (L2)

- **Composição:** um **trilho único** com divisórias hairline verticais, no lugar de 4 cards. No desktop é levemente assimétrico. No mobile, grid 2×2 com hairlines.
- **Motion:** recebe o handoff do Hero; a hairline superior de cada segmento desenha ao entrar (stagger de 50ms). Os valores usam o `CountUp` (dado real).
- **Respond (desktop):** no hover aparece um label mono com o destino real (`→ Atlas`, `→ UNIGUAÇU`, `→ DevBox`). Cada prova é um link.

### 4.2 Experiência: mapa temporal (L2)

**Dados reais** (`src/data/career.ts`):

| id | Natureza | Período |
|---|---|---|
| gocoffee | operação | nov. 2022 – dez. 2024 |
| marcondes | marketing/operação | fev. – ago. 2024 |
| atlas | engenharia | nov. 2024 – mai. 2026 |
| slingui | engenharia | jan. 2025 – mar. 2026 |
| uniguacu | engenharia | mai. 2026 – atual |

- **Eixo temporal real:** resolução mensal, marcas anuais 2022–2026, borda "agora" pela data do render.
- **Trilhas por sobreposição**, calculadas no servidor por algoritmo de empacotamento de intervalos. Meses de início e fim são **inclusivos**: intervalos que compartilham um mês (Atlas termina e UNIGUAÇU começa em mai. 2026) ficam em trilhas diferentes.
- **Não é uma sequência linear.** Experiências que coexistiram (Atlas e Slingui; Go Coffee e o início da Atlas) aparecem em trilhas paralelas.
- **A diferenciação é por natureza da atuação, não por "antes vs depois":**
  - engenharia: barra sólida;
  - operação/marketing: tracejada + legenda em texto.
  - Go Coffee coexiste com o início da Atlas, e o mapa mostra isso sem distorção.
- **Atual (UNIGUAÇU):** cyan, ponta aberta até "agora" e label "atual".
- **Motion:** as barras crescem a partir do início (`scaleX`), em stagger por data de início. Um playhead temporal varre de 2022 até agora uma vez.
- **Faixas:** gantt horizontal (md+) no topo da seção, com os cards abaixo. Eixo vertical com trilhas em colunas no mobile.
- Cada barra é um `<a>` (`Atlas, nov. 2024 – mai. 2026`) para o card correspondente.
- **Hipótese em aberto:** trilha de formação (Univel 2023–2025) fica **fora** por padrão.

### 4.3 Atlas (L3, accent emerald)

Diagrama de white label **apenas com fatos agregados declarados**:

```
[ 1 base ] ──▶ 3 clientes/operações white label          (bloco agregado)
[ 4 apps publicados ] ──▶ Play Store · App Store           (bloco agregado)
pipeline: build · testes · distribuição  (CodeMagic · GitHub Actions)
```

- **Proibido:** qualquer relação visual individual cliente → app. Esse mapeamento não existe nos dados.
- **Transform:** a base se divide em 3 ramos (Connect + `settle`); o bloco "4 apps" se liga às 2 lojas; abaixo, o trilho de pipeline com as três etapas citadas em `actions`.
- **Faixas:** desktop horizontal, ligado ao scroll enquanto o card atravessa o centro do viewport (reversível, sem pin, texto imóvel). Mobile vertical, one-shot.
- Emerald só no nó-base, nos ramos ativos e no label `mobile`.

### 4.4 Capacidades (L2)

**Matriz de evidência:** `<table>` semântica real, renderizada como grid de pontos.
- **Linhas:** Web · Mobile · Produto · Arquitetura · IA (em aprofundamento).
- **Colunas:** as fontes de evidência (experiências, projetos, labs e formação), derivadas do modelo de dados (§6.6).
- **Ponto = a relação existe nos dados.**
- **Motion:** stagger por linha.
- **Respond (desktop):** hover ou foco em uma coluna acende os pontos com o accent de cada linha (uso legítimo de vários accents, porque explicam uma relação). Os cabeçalhos de coluna são links quando a fonte tem âncora.
- `#capacidades-product` + `:target` destaca a linha (destino do pillar Produto).
- **IA:** linha tracejada + label "em aprofundamento" + violet.
- **Mobile:** sem matriz. Cada capacidade lista a evidência como tags, derivadas dos **mesmos dados**.
- Os cards de capacidade continuam como texto, possivelmente mais leves.

### 4.5 Projetos: composição e ritmo

**Ordem de layout:**
1. **DevBox** (linha inteira)
2. **Interlúdio:** Spark + PDF Transcribe, 2 colunas, só hairline, sem accent nem diagrama
3. **ClawDex** (linha inteira)
4. **Labs**

**Respiro físico:** no desktop, o fim do diagrama do DevBox e o início do diagrama do ClawDex ficam a **pelo menos ~1 viewport** de distância, garantido por conteúdo do interlúdio + espaçamento (não por vazio). O ritmo deve ser sentido: intensidade → calma → intensidade.

### 4.6 DevBox (L3, cyan)

- **Trilho de comandos reais:** `inspect → plan → init → up` (a ordem descrita em `built`). `doctor · fidelity · down · reset` ficam num ramo secundário, em muted.
- Um playhead narrativo percorre o fluxo principal uma vez.
- **Fronteira de produção:** linha tracejada rotulada `produção` que o trilho **nunca cruza**. Materializa a decisão real "nunca se conecta à produção".
- **Sem terminal fake, sem logs ou saídas inventadas.**
- **Faixas:** desktop ligado ao scroll; mobile vertical one-shot.

### 4.7 ClawDex (L3, accent violet)

```
                         [ HUMANO ]
                             │  confirmação
                             ▼
Discord ──▶ [ agente · memória: fase · objetivo · riscos · briefing ] ◀──▶ Linear (GraphQL)
  leitura  ─────────────────────────────────────────────▶ livre
  mutação  ──▶ PREVIEW ──▶ ▣ AGUARDANDO HUMANO ──▶ CONFIRMADO ──▶ EXECUÇÃO
```

- Duas pistas, **leitura** e **mutação**, vindas da decisão real "leitura separada de mutação".
- **Confirmação inequivocamente humana:**
  - O nó `HUMANO` fica **fora da pista do agente**, e a linha de confirmação desce dele até o portão.
  - O portão só abre **depois** que essa linha chega.
  - O agente nunca atravessa o portão sozinho. O avanço no scroll é apenas a continuação da demonstração.
- **Estados no i18n:**
  - pt-BR: `PREVIEW · AGUARDANDO HUMANO · CONFIRMADO · EXECUÇÃO`
  - en-US: `PREVIEW · WAITING FOR HUMAN · CONFIRMED · EXECUTE`
- Violet só no nó do agente e no portão.
- **Faixas:** desktop ligado ao scroll; mobile vertical one-shot.
- **Reduced:** diagrama estático com o humano conectado ao portão e todos os estados rotulados.
- O card ganha `id="clawdex"`.

### 4.8 Labs (L1)

Lista de linhas com hairline (nome · descrição · GitHub), em vez de cards. Reveal em stagger.

### 4.9 Como penso (L1)

- **Lista editorial:** índice mono grande `01–06` (a ordem real), título, hairline e evidência em label mono.
- **Desktop:** heading em `position: sticky` à esquerda (CSS nativo, sem pin nem hijack), lista à direita.
- A hairline de cada item desenha ao entrar. O item "estudando" usa hairline tracejada + label.

### 4.10 Sobre (L1)

Citação em Fraunces como protagonista. "Dados" vira **ficha técnica**: label mono + valor + hairline, só com dados reais. Motion: apenas Reveal.

### 4.11 Comunidade (L1)

DevParaná com nó cyan "atual" (fev. 2025 – atual). Escotismo neutro (desde 2016). Períodos em mono. Reveal.

### 4.12 CTA (L2)

**Fechamento do ciclo:** o único eco direto do dial. Um arco hairline com a seta **evolução → ideia** desenha ao entrar. Não usa dial nem graduação. Os links mantêm Respond de hover e foco.

### 4.13 Header

- **Indicador de seção ativa:** hairline sob o item de navegação. Transição CSS de `transform` / `width` a partir de valores medidos na troca de seção.
- `aria-current="location"` no link ativo.
- **Sem barra de progresso de scroll.**
- Mobile: o item ativo é marcado no sheet.

### 4.14 Footer

Estático, com hairline superior.

---

## 5. Responsivo e acessibilidade

### 5.1 Faixas e capacidades

| Faixa | Largura |
|---|---|
| Mobile | <768px |
| Tablet | 768–1023px (`md`) |
| Desktop | ≥1024px (`lg`) |

- **Largura decide layout. Capacidade decide interação:** Respond e parallax dependem de `(hover: hover) and (pointer: fine)`.
- **Scroll-sync só no desktop** (exceto a saída do Hero). Abaixo de 1024px, L3 vira one-shot por in-view.

### 5.2 Matriz de comportamento

| Seção | Mobile | Tablet | Desktop |
|---|---|---|---|
| Hero | texto → instrumento · chips · intro por in-view · só graduação gira · saída com escala e opacity | 2 col · ambiente completo · saída com rotação e escala | completo · sangria · parallax · handoff |
| Provas | 2×2 | trilho | trilho assimétrico + destino no hover |
| Mapa temporal | vertical | gantt compacto | gantt |
| Atlas / DevBox / ClawDex | vertical one-shot | horizontal one-shot | horizontal ligado ao scroll |
| Capacidades | tags | matriz | matriz + hover de coluna |
| Como penso | lista | lista | heading sticky + lista |
| Header | ativo no sheet | indicador | indicador |
| CTA | arco one-shot | arco one-shot | arco + Respond |

### 5.3 Overflow

- **Remover o `overflow-x-clip` da raiz** (`page.tsx`). Ele mascara overflow acidental.
- Sangria intencional fica **contida no próprio wrapper** (Hero) e é marcada com `data-bleed`. Visualizações que extrapolam têm contenção própria.
- O QA verifica **os bounds reais de cada elemento** (fora do viewport e não marcado como `data-bleed` = falha), não apenas `scrollWidth === clientWidth`.

### 5.4 Escala, zoom e labels

- Diagramas: geometria em SVG com `viewBox`. **Texto sempre em HTML sobreposto** (traduzível, selecionável e sempre na vertical).
- Mono com no mínimo 11px.
- **Labels decorativas ou redundantes** podem se esconder quando não cabem.
- **Labels interativas** (pillars, barras do mapa, cabeçalhos da matriz, chips) **nunca desaparecem.** Antes disso, quebram linha, mudam de posição, simplificam o layout ou trocam de apresentação. O nome acessível existe sempre, e o reconhecimento visual de uma ação é preservado.
- Testado com zoom de 200%, 320px de largura e celular deitado.

### 5.5 Representação acessível única

- Versões responsivas alternativas (matriz/tags, gantt horizontal/vertical, labels flutuantes/chips) são alternadas **só com `display: none` via media query**, que remove a versão inativa da árvore de acessibilidade.
- **Proibido** usar `sr-only`, `opacity: 0`, `visibility` parcial ou `aria-hidden` para esconder a alternativa.
- **Proibido** trocar versões por JS (`matchMedia` no render).
- Conteúdo equivalente, **nunca duplicado** na navegação do leitor de tela.

### 5.6 Semântica e teclado

- **Nenhuma informação vive só na visualização.** Cada diagrama ilustra um texto que já existe. Diagramas são `<figure>` + `<figcaption>` (visível ou sr-only), com o SVG `aria-hidden`.
- Matriz de capacidades: `<table>` com `scope` e texto acessível por célula ("Web — UNIGUAÇU: há evidência").
- Barras do mapa, pillars, provas e cabeçalhos da matriz são `<a>` reais com nome completo.
- **Skip link** "Pular para o conteúdo" (novo).
- `scroll-padding-top` no `html` + `scroll-mt-*` nas seções: **foco e âncoras nunca ficam escondidos sob o header sticky** (WCAG 2.4.11).
- Ordem de tab = ordem visual. Foco com o ring atual.
- `aria-current="location"` na navegação.
- Termos em inglês no pt-BR (`build`, `release`, `white label`) ficam em `<span lang="en">`.

### 5.7 Cor e contraste

- Texto ≥4.5:1.
- Gráfico que carrega informação (barras, pontos, nós, portão) ≥3:1 contra o fundo (WCAG 1.4.11). A graduação é decorativa.
- **Nunca só cor** (WCAG 1.4.1):
  - atual = cyan + "atual";
  - engenharia vs operação = sólido vs tracejado + legenda;
  - aprofundamento = tracejado + label;
  - toggle = ON/OFF em palavra.
- **`forced-colors: active`:** strokes em `currentColor` / `CanvasText`, accents mapeados para cores do sistema, instrumento e diagramas continuam visíveis.

### 5.8 Checklist manual (complementa o E2E)

1. Teclado do início ao fim.
2. NVDA + Chrome no Windows: figcaptions, tabela, toggle, `aria-current`.
3. Reduced motion ligado e trocado com a página aberta.
4. JS desabilitado.
5. Zoom de 200%, 320px e celular deitado.
6. Alto contraste do Windows.
7. Contraste medido nos dois temas.

---

## 6. Arquitetura técnica e performance

### 6.1 Estrutura

```
src/lib/motion/
  policy.ts            puro: tipos, resolveMotionPolicy(), constantes (storage key, atributos)
  bootstrap.ts         gera o script inline a partir das constantes de policy.ts
  store.ts             store externo: <html data-*>, localStorage, matchMedia, evento storage
  tokens.ts            durações/easings/springs em TS (espelhados em CSS vars)
src/styles/motion.css  tokens CSS, keyframes, estados reveal/connect, gating ambient, forced-colors
src/components/motion/
  motion-toggle.tsx    client
  reveal-observer.tsx  client, renderiza null
  scroll-progress.tsx  client, escreve --p no wrapper de um diagrama
src/components/hero/
  instrument-geometry.ts   puro
  hero-instrument.tsx      server
  instrument-stage.tsx     client
src/components/diagrams/
  diagram-figure.tsx       server (figure + caption + svg aria-hidden + overlay HTML)
  career-map.tsx · atlas-diagram.tsx · devbox-diagram.tsx · clawdex-diagram.tsx · cycle-arc.tsx
src/data/
  career.ts · evidence.ts · projects.ts (existente)
src/lib/
  pack-lanes.ts · format-period.ts   puros
```

### 6.2 Fronteira Server / Client

- **Server por padrão:** seções, SVG do instrumento, diagramas, mapa temporal e matriz. Toda a marcação vem pronta no HTML.
- **Ilhas client:** `MotionToggle`, `RevealObserver`, `InstrumentStage`, `ScrollProgress` (uma por diagrama L3), `SiteHeader` (já é client; ganha o indicador) e `CountUp` (migrado para observer e política).
- **Regra:** uma ilha só escreve atributos ou CSS vars em um wrapper. Ela não renderiza a visualização.

### 6.3 Store da política

- `resolveMotionPolicy({ systemReduced, stored }) → { reduced, ambient }` é uma função pura.
- **`store.ts`:**
  - `getSnapshot()` lê `<html data-motion / data-ambient>`;
  - `setAmbient()` escreve atributo e `localStorage` e notifica;
  - escuta `matchMedia(change)` e o evento `storage` (outras abas).
- `useMotionPolicy()` = `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)`, com o snapshot do servidor em `{ reduced: false, ambient: "on" }`.
- O texto ON/OFF do toggle vem de **CSS** a partir de `html[data-ambient]`, então nunca pisca. O `aria-pressed` é corrigido no primeiro render client.
- **Sem Provider/context e sem `MotionConfig`**, porque não há componentes `motion.*` (§6.10).

### 6.4 Bootstrap antes do primeiro paint

- `<script>` inline e síncrono no `<head>` do `layout.tsx`, gerado por `bootstrap.ts` (~400 bytes, as mesmas constantes de `policy.ts`).
- Define `data-js`, `data-motion` e `data-ambient`.
- Usa `try/catch` em volta do `localStorage`; em caso de falha, segue apenas o sistema.
- Se o script falhar, nenhum atributo é escrito e a página fica **estática e visível**.
- O `<html>` já tem `suppressHydrationWarning`.

### 6.5 Reveal e o IntersectionObserver compartilhado

- **SSR:** o elemento sai com `data-reveal` vazio, portanto **visível**.
- **`RevealObserver`** (montado uma vez no layout):
  1. Faz uma passada síncrona: elementos já no viewport recebem `data-reveal="instant"` (visíveis, sem animação).
  2. Os demais recebem `data-reveal="pending"` e entram no **único** `IntersectionObserver`.
  3. Ao intersectar, o elemento vira `data-reveal="in"` e é removido do observer (dispara uma vez).
- **O CSS só esconde `[data-reveal="pending"]`, e só sob `html[data-js][data-motion="full"]`.** O "pronto" é **por elemento**:
  - um elemento que o observer não registrou nunca é escondido;
  - em re-render de RSC (troca de idioma, por exemplo), nós novos chegam visíveis.
- **Fail-safe:** sem JS, com erro de bundle ou falha de hidratação, o conteúdo fica visível e estático.
- O mesmo mecanismo atende Reveal, Connect de entrada, one-shot dos diagramas, pausa do ambiente do Hero e (numa segunda instância, com opções próprias) a seção ativa do header.
- **Stagger:** `--i` no elemento e `transition-delay: min(calc(var(--i) * 50ms), 300ms)`.
- O `Reveal` com framer e os hooks framer do `CountUp` são **removidos**.

### 6.6 Modelo de capacidades e evidências (`src/data/evidence.ts`)

```ts
type CapabilityId = "web" | "mobile" | "product" | "architecture" | "ai";
type SourceId = "uniguacu" | "atlas" | "slingui" | "marcondes" | "gocoffee"
  | "devbox" | "clawdex" | "spark" | "pdfTranscribe" | "formApi" | "postIa" | "unipds";
type Pillar = "web" | "mobile" | "product" | "ai";

capabilities: Record<CapabilityId, { pillar?: Pillar; status: "core" | "deepening" }>
sources:      Record<SourceId, { kind: "experience" | "project" | "lab" | "education"; target?: `#${string}` }>
evidence:     ReadonlyArray<readonly [CapabilityId, SourceId]>
```

- Os dados respondem: **qual capacidade tem evidência em qual experiência ou projeto?** O i18n continua com nomes, descrições, labels e texto (bloco novo `evidenceSources.{id}.name`).
- As strings `capabilities.*.evidence` do i18n **são removidas** depois da migração. Matriz e tags são derivadas dos dados (fonte única).
- **Migração verificada por teste:** as relações reproduzem exatamente as evidências atuais antes da remoção.
- O schema exato pode ser refinado na implementação, desde que mantenha a separação **dados ↔ apresentação/tradução**.

### 6.7 Mapa temporal

- `src/data/career.ts`: `{ id, kind: "engineering" | "operations", start: YearMonth, end: YearMonth | null, target }`.
- `packLanes(intervals, now)` é puro, roda no servidor e trata meses como inclusivos.
- `formatPeriod(start, end, monthNames, currentLabel)` gera os períodos exibidos. Os nomes de mês e "atual" ficam no i18n; as strings `period` atuais saem depois que um teste prova igualdade.
- Go Coffee e Marcondes ganham `id` nos itens do card.

### 6.8 Geometria declarativa do Hero (`instrument-geometry.ts`)

- `VIEWBOX`, centro, raios (graduação, fases, órbita de pillars, foto).
- `phases: { id, startDeg, endDeg }[]` com gap.
- `pillars: { id, angleDeg, target }[]`.
- `ticksPerPhase: { base: 6, lg: 12 }`.
- Helpers `polar()`, `arcPath()` e `toPercent()`.
- **Fonte única** para o SVG e para o posicionamento dos labels HTML.
- Os ângulos exatos dos pillars são calibrados no protótipo (E2).

### 6.9 Diagramas: uma definição, dois motores

- Cada diagrama é server-rendered e animado **só em CSS**, a partir de `--p` (0→1), registrada com `@property` (`<number>`, **valor inicial 1**, ou seja, estado final por padrão).
- **Etapas narrativas = faixas de `--p`**, por exemplo `--s-human: clamp(0, (var(--p) - .45) / .15, 1)`. A partir delas derivam `stroke-dashoffset`, `opacity` e `transform`. A tabela de etapas fica documentada no topo de cada arquivo de diagrama.
- **Linhas:** atributo SVG `pathLength="1"` + `stroke-dasharray: 1` + `stroke-dashoffset: 1 → 0`. O motion value `pathLength` do framer **não** é usado.

**Motores de `--p`:**

| Contexto | Motor |
|---|---|
| Desktop + `motion=full` | `ScrollProgress` (framer `useScroll` → `style.setProperty("--p")`), assinando o scroll só enquanto o diagrama está visível |
| Mobile/tablet + `motion=full` | transição CSS do `--p` registrado de 0→1 quando `data-reveal="in"` |
| `reduced` ou sem JS | `--p: 1`, estático |

- **A ordem narrativa é garantida pelas faixas.** No ClawDex, `human` termina antes de `gate-open` começar.
- Mesmo padrão no Hero: `--exit` (saída) e `--px` / `--py` (pointer, com spring `respond`).

### 6.10 CSS vs Framer

| Camada | Responsável |
|---|---|
| Renderização de **todo** movimento (intro, ambiente, reveal, connect, diagramas, saída, parallax) | **CSS**, a partir de atributos e CSS vars |
| Adaptadores de input (progresso de scroll, spring do pointer) | **framer-motion, só hooks** (`useScroll`, `useSpring`, `useMotionValueEvent`) |
| Indicador de seção ativa | CSS (transição a partir de valores medidos) |

**Uma engine por animação.** Não existem duas implementações da mesma animação.

### 6.11 Lazy loading

- Diagramas sem `next/dynamic` (são markup de servidor + CSS).
- `ScrollProgress` só monta no desktop com motion e só assina o scroll enquanto visível.
- Imagens abaixo da dobra usam o lazy padrão do `next/image`.
- **Fraunces com `preload: false`** (só aparece abaixo da dobra). Manrope e Geist Mono continuam com preload.

### 6.12 Orçamento de bundle

- **Baseline medido na E0** (chunks de `.next/static` somados em gzip).
- JS client total da Fase 2 **≤ baseline + 5 KB gz**. A expectativa é ficar **abaixo** do baseline, pela saída dos componentes `motion.*`.
- CSS: ≤ +8 KB gz.
- **Zero dependências novas de runtime.**

### 6.13 Orçamento de main thread

- Nenhum JS por frame, exceto adaptadores ativos. Cada um escreve no máximo 3 CSS vars, num wrapper de subárvore pequena.
- Nenhuma leitura de layout em handler de scroll (`getBoundingClientRect` só no init, no resize ou na troca de seção).
- Ambiente e parallax em **wrappers HTML compostos** (§3.11). O realce de fase usa `opacity` em paths pequenos.
- **Metas:** zero long tasks >50ms atribuíveis a motion; TBT sem regressão; INP ≤200ms.

### 6.14 Core Web Vitals (Lighthouse mobile com throttling, comparado ao baseline da E0)

| Métrica | Laboratório | Campo |
|---|---|---|
| LCP | ≤2.0s | p75 ≤2.5s |
| CLS | ≤0.05 | — |
| INP | ≤200ms | — |

### 6.15 Imagens e LCP

- Os candidatos a LCP (`h1` e foto) ficam **visíveis no primeiro paint**.
- **Foto:**
  - `preload` (já existe);
  - `sizes` explícito para o diâmetro real (por exemplo `(min-width: 1024px) 19rem, 47vw`);
  - `images.formats: ["image/avif", "image/webp"]` no `next.config.ts`.
- Verificar se `src/assets/images/profile/diogo-gulhak.png` ainda é usado; remover se não for.

### 6.16 Prevenção de layout shift

- Instrumento e diagramas em caixas com `aspect-ratio` fixo no SSR; labels absolutos dentro delas.
- Altura do mapa temporal calculada no servidor.
- Versões responsivas trocadas por CSS, nunca por JS.
- Toggle com largura fixa (ON/OFF em mono).
- Indicador do header absoluto.
- Fontes via `next/font` (fallback com `size-adjust`).

### 6.17 Correções incluídas na Fase 2

- `scroll-smooth` sempre ativo → desligar sob reduced motion.
- `Reveal` atual renderiza conteúdo em `opacity: 0` no SSR → CSS-driven com fail-safe.
- `overflow-x-clip` na raiz → remover e auditar.
- `#clawdex` inexistente → criar.
- Skip link ausente → criar.
- Foco sob o header sticky → `scroll-padding-top`.

---

## 7. Implementação em etapas

Cada etapa termina com:
- commit próprio;
- `tsc` + lint + build + testes da etapa;
- conferência em light/dark e pt-BR/en-US;
- revisão do usuário antes da próxima etapa.

| Etapa | Escopo |
|---|---|
| **E0 Baseline** | medir bundle, Lighthouse e screenshots; instalar e configurar Playwright + `@axe-core/playwright` (devDependencies) e o runner `node --test` |
| **E1 Fundação** | tokens (neutros quentes, pillars); `motion.css`; `policy` / `bootstrap` / `store`; `MotionToggle`; `RevealObserver`; migrar Reveal e CountUp; correções da §6.17 (exceto `#clawdex`) + auditoria de overflow |
| **E2 Hero** | geometria, SVG, intro, ambiente, toggle no instrumento, `InstrumentStage` (saída e pointer). **Gate:** limitação do framer-motion é documentada aqui antes de qualquer proposta de dependência |
| **E3** | provas (trilho e handoff) + indicador do header + mapa temporal (`career.ts`, `packLanes`, `formatPeriod`) |
| **E4** | `DiagramFigure` + `ScrollProgress` + Atlas |
| **E5** | modelo de evidências + matriz `<table>` + tags no mobile |
| **E6** | projetos: composição e respiro, DevBox, ClawDex (+ `#clawdex`), labs |
| **E7** | Como penso, Sobre, Comunidade, arco do CTA, footer |
| **E8** | QA completo (§5.8 + §8) + verificação de orçamentos + `forced-colors` |

---

## 8. Testes

### 8.1 Unitários: `node --test` (zero deps; o Node 24 executa `.ts` nativamente)

Módulos puros usam apenas imports relativos ou `import type`.

- `resolveMotionPolicy`: todas as combinações de `S` × `U`, incluindo a mudança de `S` com a página aberta.
- `packLanes`: sobreposição, meses inclusivos, intervalo aberto até `now`.
- `formatPeriod`: igualdade com as strings atuais (pt-BR e en-US).
- Geometria do Hero:
  - arcos cobrem 360° menos os gaps;
  - pillars fora das fronteiras de fase;
  - labels entre 0 e 100%;
  - ticks maiores nas fronteiras.
- Evidências:
  - ids válidos;
  - labels nos dois locales;
  - equivalência com as strings atuais na migração.

### 8.2 E2E: Playwright + `@axe-core/playwright` (devDependencies, fora do bundle)

**Renderização e robustez**
- Página carrega em pt-BR e en-US, sem exceção de runtime.
- Nenhum conteúdo essencial depende de motion para aparecer.
- JS desabilitado: legível e funcional; todo `[data-reveal]` com opacity computada igual a 1; diagramas no estado final.
- Falha ou ausência do enhancement de Reveal (script bloqueado) não esconde conteúdo.

**Responsividade:** 320, 390, 768, 1024 e desktop amplo (1440).
- Sem overflow horizontal acidental. Bounds de cada elemento dentro do viewport, exceto `[data-bleed]`.
- Elementos interativos não cortados.
- Hero dentro dos limites esperados.
- Visualização responsiva correta por faixa (e só uma na árvore de acessibilidade).
- Sem sobreposição de texto.

**Motion**
- `prefers-reduced-motion: reduce` vs normal.
- Toggle ON/OFF: `aria-pressed`, ambiente pausado (`animation-play-state`).
- Persistência após reload com motion desligado.
- **Sem flash de ambiente** antes de a política ser resolvida (primeira visita com reduced motion).

**Teclado:** skip link, header, CTAs, pillars, provas, mapa temporal, matriz, projetos, toggle e contato são todos alcançáveis. Foco nunca escondido sob o header sticky.

**ClawDex:** valida **estados e ordem** (`PREVIEW → WAITING FOR HUMAN → CONFIRMED → EXECUTE`), não timing.
- O nó/estado de confirmação humana existe explicitamente no DOM.
- Com `--p` intermediário fixado, o portão está fechado até a etapa humana estar completa.

**Acessibilidade automatizada (axe):** homepage pt-BR e en-US × dark e light × mobile e desktop. **Zero violações críticas ou sérias introduzidas pela Fase 2.** O axe complementa, não substitui, o checklist manual com NVDA (§5.8).

**Links e âncoras**
- Todos os targets dos pillars existem (`#uniguacu`, `#atlas`, `#capacidades-product`, `#clawdex`), assim como os da navegação e das barras do mapa.
- `aria-current` correto.
- Nenhuma âncora termina sob o header.

**Screenshots estruturais**, sem transformar a suíte em pixel diff frágil: Hero desktop, Hero mobile, reduced motion, mapa temporal, Atlas, matriz, DevBox e ClawDex (estado final).

---

## 9. Critérios de aceite da Fase 2

1. Todos os itens das §8.1 e §8.2 passando; checklist manual §5.8 executado.
2. Orçamentos §6.12–6.14 atendidos em relação ao baseline da E0.
3. Nenhum elemento técnico sem referente real (revisão explícita de cada label, estado e diagrama).
4. Nenhum conteúdo invisível sem JS, com reduced motion ou com falha de enhancement.
5. `MOTION OFF` congela todo movimento ambiente; a preferência persiste; não há flash.
6. pt-BR e en-US sincronizados (`satisfies SiteContent`), incluindo os novos labels.
7. Zero dependências novas de runtime; Playwright e axe apenas como devDependencies.

---

## 10. Hipóteses e decisões futuras (não bloqueiam o início)

- **Valores OKLCH finais** dos neutros e pillars: ajustados na E1 com medição de contraste nos dois temas.
- **Ângulos dos pillars, raios e faixas de `--p`** de cada diagrama: calibrados nos protótipos (E2, E4, E6).
- **Trilha de formação** no mapa temporal: fora por padrão; reavaliar na E3.
- **Limitação do framer-motion:** se surgir na E2, é documentada antes de qualquer proposta de dependência.
- **CSS scroll-driven animations** (`animation-timeline`): fora de escopo; possível evolução futura.
- **Link do UniScale** no card da UNIGUAÇU: removido temporariamente na Fase 1 (domínio retornando 523). Recolocar quando o domínio voltar (a prop `link` e o label `visitSite` foram mantidos).
