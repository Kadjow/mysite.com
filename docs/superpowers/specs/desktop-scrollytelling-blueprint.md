# Fase 2.5 — Desktop Scrollytelling · Blueprint

- **Data:** 2026-10-11
- **Branch:** `feat/site-motion-system`, base `540ffa2` (baseline de performance desta fase). Só local; sem push,
  merge ou release. Fase 3 (performance/LCP) **não** é reaberta aqui.
- **Status:** **Gate S0 aprovado com ajustes** (decisões D1–D8 em §1, já incorporadas ao texto). Execução em um
  milestone contínuo com gates internos de validação (§19).
- **Supersede, só no modo story (≥ 1200 px + motion full):** princípio 4 da spec da Fase 2 ("sem pin") passa a
  "um palco sticky controlado". Princípio 3 ("uma engine") continua: o render é CSS a partir de CSS vars.

---

## 1. Decisões do Gate S0

| # | Decisão |
|---|---|
| D1 | Narrativa aprovada. **O Hero não começa como "texto à esquerda + palco à direita"**: a primeira dobra é uma composição imersiva, e é o próprio Hero que se reorganiza no sistema de scrollytelling (§5, T0). Os 4 pilares são os **pontos de origem** da história. |
| D2 | No desktop story a matriz vira grafia do palco (`aria-hidden`). Toda relação factual capacidade × fonte continua **uma vez** no texto (links "Onde aparece"). Sem tabela invisível redundante. Tablet/mobile mantêm representação estática. |
| D3 | Redução de duplicação aprovada. O Sobre passa por **auditoria semântica**: sai o que já foi contado; fica contexto pessoal, forma de pensar, trajetória e identidade. Pode ser reescrito menor e mais editorial. *Menos repetição, não menos identidade.* |
| D4 | **Labs depois do ClawDex.** DevBox → Spark + PDF (respiro) → ClawDex → Labs (desaceleração) → Como penso → Sobre → Além do código → CTA. |
| D5 | Nenhuma imagem inventada. Só a foto real + SVG, linhas, nós, tipografia, diagramas, máscaras, composição e motion. Screenshots reais entram só se fornecidos. |
| D6 | **≥ 1200 px**: story completo. **768–1199**: intermediário (sem sticky longo, diagramas independentes, estados finais, no máximo one-shot/reveal). **< 768**: estático. `prefers-reduced-motion: reduce` → estático em qualquer largura. |
| D7 | Mobile sem scroll exit, sem scrub, sem one-shot narrativo, sem parallax, sem pinning. Ficam hover/focus, transições de interface, tema, idioma. Mobile = excelente portfólio estático, não versão reduzida do desktop. |
| D8 | **Sem Anime.js.** Zero nova dependência de runtime. Se surgir limitação concreta que ele resolva muito melhor: parar e reportar. |
| Comprimento | **Alvo 18–20 viewports** no desktop story (1440×900); teto absoluto 21. Hoje ≈ 13. Sem scroll morto. |
| Modelo visual | Palco persistente que **muda de significado por transformação**: elementos da cena anterior movem, reduzem, expandem, se reagrupam ou trocam de função para formar a seguinte. **Proibido** "fade out tudo → fade in próxima". |
| Texto | A coluna narrativa não é outra versão do gráfico: títulos, frases curtas, evidências, contexto, decisões, resultados. Texto e gráfico se complementam. |
| ClawDex | Entre PREVIEW e WAITING FOR HUMAN a mutação **para** visualmente ("HUMAN REQUIRED") enquanto o scroll segue livre. Pausa narrativa, não hijacking. |

---

## 2. Diagnóstico

Hoje o site é **página tradicional com quatro diagramas encaixados**: cada diagrama anima, para, e logo abaixo um card
reconta em texto o que ele mostrou. A Fase 2.5 troca isso por **um palco que se transforma continuamente enquanto o
texto rola ao lado**, nascendo do próprio Hero.

### 2.1 Inventário atual (`src/app/page.tsx`; 1440×900 ≈ 11 770 px ≈ 13 vh)

| # | Seção | Hoje | Motion hoje (≥ 1024) |
|---|---|---|---|
| 1 | Hero `#inicio` | texto · instrumento (dial, 4 fases, 4 pillars-link, foto, toggle) | intro, ambient, `--exit`, parallax |
| 2 | Provas | trilho de 4 células | reveal + count-up |
| 3 | Experiência `#experiencia` | `CareerMap` → 4 cards (Atlas com diagrama) | sweep; scrub Atlas |
| 4 | Capacidades `#capacidades` | `<table>` 5×11 → 5 cards | reveal |
| 5 | Projetos `#projetos` | DevBox card+diagrama → Spark/PDF → ClawDex card+diagrama → Labs | scrub |
| 6–9 | Como penso · Sobre · Além do código · CTA | editorial / cards / arco | reveal |

Imagens: só `assets/images/profile/diogo-gulhak.webp`. `assets/images/projects/` vazio.

### 2.2 Duplicação (aparições visuais fora de `sr-only`)

| Informação | Vezes | Onde |
|---|---|---|
| 3 clientes / white label / 1 base | 6 | prova · diagrama · Desafios · O que fiz · Resultado · Como penso |
| 4 apps publicados / lojas | 5 | prova · diagrama · Desafios · Resultado · Sobre |
| Pipeline + CodeMagic · GitHub Actions | 4 | diagrama · O que fiz · Resultado · tags |
| DevBox v1.0.0 | 3 | prova · meta · Estado |
| ClawDex Discord/agente/Linear/memória | 3 | diagrama · O que construí · tags |
| Comandos DevBox | 2 | diagrama · chips `<code>` |
| "Nunca conecta à produção" / leitura × mutação | 2 cada | fronteira/trilhas · decisões |
| Empresa + período · título de capacidade | 2 cada | mapa/matriz · cards |
| Trajetória profissional | 2 | Experiência · Sobre (parágrafos 1–3) |
| 300+ páginas | 2 | prova · bullet UNIGUAÇU |

Padrões: **diagrama → card que reconta** e **índice visual → cards que reindexam**.

---

## 3. Modos de apresentação

| Modo | Condição | Comportamento |
|---|---|---|
| **story** | JS ∧ motion full ∧ `(min-width: 1200px) and (min-height: 600px)` | palco sticky, progresso por trecho, transformação contínua |
| **intermediário** | 768–1199 (ou ≥ 1200 com altura < 600), motion full | fluxo normal; Hero em 2 colunas com intro + ambient + toggle; diagramas independentes one-shot; reveal |
| **estático** | < 768, **ou** reduced motion, **ou** sem JS, **ou** print | conteúdo direto; diagramas em estado final; Hero parado (sem intro, ambient, exit, parallax); toggle oculto (não há o que pausar); só transições de interface |

- `html[data-story]` é decidido no **bootstrap inline** (o mesmo que define `data-motion`), antes do primeiro paint:
  sem flash, sem CLS. O store atualiza ao vivo (resize, zoom, reduced ligado durante a página).
- A altura mínima evita o story em notebooks com janela muito baixa; zoom 200 % em 1440 → 720 px CSS → intermediário.

---

## 4. Arquitetura: um track, um palco, texto que rola

```text
main
├─ StoryTrack (position: relative)
│  ├─ section#inicio        texto do Hero (h1 = LCP, SSR, inalterado no conteúdo)
│  ├─ div.story-rig         absolute, inset 0, pointer-events none   ← fora do fluxo no modo story
│  │   └─ div.story-stage   sticky; top = header; height = 100svh − header
│  │        ├─ layer hero   HeroInstrument (SSR: foto, pillars-link, toggle) — o mesmo componente de hoje
│  │        └─ layers 1..n  provas · carreira · Atlas · matriz · DevBox · ClawDex (decorativas, client, lazy)
│  ├─ ul.proofs             passos
│  ├─ section#experiencia   passos
│  ├─ section#capacidades   passos
│  └─ section#projetos      passos (DevBox) · respiro largura total · passos (ClawDex) · Labs
├─ section#como-penso · #sobre · #alem-do-codigo · #contato   (fluxo normal)
```

- **Ordem de DOM = ordem de leitura e de Tab de hoje:** h1 → CTAs → pillars → toggle → provas → experiência…
  O rig vem depois do texto do Hero, mas é `absolute`: visualmente cobre o track inteiro, e o palco sticky dentro dele
  fica preso do topo do track até o fim dos Labs. Fora do modo story o rig volta ao fluxo (no intermediário, o track
  vira grid de 2 colunas só na linha do Hero, reproduzindo o layout atual).
- **Palco = visual; texto = conteúdo.** Layers 1..n são `aria-hidden` + `inert` + `pointer-events: none`. A layer
  hero mantém sua semântica (figure, `figcaption`, alt da foto, links dos pillars, toggle); quando o Hero está
  decomposto, pillars e toggle recebem `inert` (escrita de atributo só ao cruzar o limiar).
- **Coordenadas compartilhadas:** todas as layers desenham no **mesmo sistema do instrumento** (viewBox 440, centro
  220), num "canvas" quadrado que coincide com o instrumento na pose de palco. Assim um nó de pilar e o nó de prova que
  o substitui ocupam exatamente o mesmo ponto da tela: a troca entre layers é invisível e o elemento **parece** seguir
  viajando. Rótulos HTML usam `left/top` estáticos em % e se movem só por `translate` em unidades de container
  (`cqw/cqh`).
- **Movimento composto em CSS:** uma posição que atravessa várias transições é
  `A + (B − A)·k₁ + (C − B)·k₂ + …`, com `kᵢ` = progresso (0→1, com easing) de cada transição. Como as transições são
  sequenciais, a soma é exata e reversível, e o estado é **função pura da posição de scroll**.

### 4.1 Driver de progresso

- Client, **nativo, ~1–2 KB**, carregado com a página (não lazy): o estado precisa existir no primeiro frame após a
  hidratação para que deep link e refresh fiquem coerentes. Framer continua apenas onde já estava (Hero, lazy).
- Trechos = elementos do texto com `data-seg="<nome>"`. Medidos (`getBoundingClientRect`) **só** no mount, no resize e
  quando o `ResizeObserver` do track acusa mudança de altura (fontes, idioma). Nunca por frame.
- Por frame (`scroll` passivo → 1 `requestAnimationFrame`): lê `scrollY`, calcula
  `p = clamp((scrollY + linha − topo) / altura, 0, 1)` para **todos** os trechos (aritmética pura), escreve
  `--<nome>` no palco **só** para os que mudaram. Rolagem rápida não deixa cena presa: todo frame recalcula tudo.
- Sem React state por frame. Sem layout read por frame.
- **Pendência de reload/deep link:** um script inline mínimo marca o palco como pendente quando a navegação é reload,
  back/forward ou tem hash; o driver remove a marca após a primeira escrita. Evita mostrar a pose do Hero sobre o texto
  da Atlas por alguns centésimos de segundo.

---

## 5. Narrativa e cenas (modo story)

```text
HERO imersivo ─T0─► palco à direita ─T1─► PROVAS ─T2─► CARREIRA ─T3─► ATLAS ─T4─► CAPACIDADES ─T5─► DEVBOX
                                                                                                   │
CTA ◄── Além ◄── Sobre ◄── Como penso ◄── LABS (desmontagem) ◄── CLAWDEX ◄─T6─ RESPIRO (Spark + PDF) ◄─┘
```

Fio condutor: **os 4 nós dos pilares do Hero** (Web, Mobile, Produto, IA). Eles nunca somem de uma vez: viram as
origens das provas, as provas viram marcos no eixo do tempo, a barra da Atlas vira a arquitetura, a arquitetura vira
colunas de evidência, a matriz colapsa no trilho do DevBox, e o ClawDex nasce de um ponto remanescente.

### Hero (T0 — o Hero se reorganiza)

- **Scroll 0, pose imersiva:** h1 grande à esquerda; o instrumento **grande** (≈ 80 % da altura útil), deslocado à
  direita e sangrando a borda; campo de pontos ocupando o palco inteiro. Intro, ambient, toggle e pointer como hoje.
- **T0 (primeira ~meia viewport):** o instrumento reage — gira levemente, perde a graduação fina — e **encolhe e
  desliza** para a pose de palco (centro da área direita). O texto do Hero sai por cima, rolando normalmente. O campo
  de pontos recua para a área do palco. Só `transform`/`opacity`.

### Provas (T1)

- O dial se decompõe: fases e graduação recuam, a foto se recolhe em máscara circular (escala + opacidade; ela volta
  no Sobre). Os **4 nós dos pilares se soltam do anel** e deslizam para uma coluna; a linha de handoff vira a espinha
  que os liga. Cada prova lida acende o nó de origem e uma linha curta corre em direção ao texto.

| Prova | Origem | Respaldo |
|---|---|---|
| 4 apps publicados | Mobile | `EVIDENCE.mobile ∋ atlas` |
| 3 operações white label | Produto | `EVIDENCE.product ∋ atlas`; item "White label" |
| 300+ páginas | Web | `EVIDENCE.web ∋ uniguacu` |
| DevBox v1.0.0 | IA / Dev Tooling | `EVIDENCE.ai ∋ devbox` |

### Carreira (T2)

- A espinha gira para horizontal e vira o **eixo do tempo** (2022 … 2026 · agora). Os nós deslizam para a posição
  temporal da fonte (Atlas → nov. 2024–mai. 2026; 300+ → mai. 2026; DevBox estaciona apagado em "agora") e **as
  barras crescem a partir deles**; Go Coffee, Marcondes, Slingui desenham por data de início.
- Texto: passos cronológicos curtos (cargo · empresa · período · 1–3 frases de evidência). Barra do passo ativo em
  destaque. Âncoras `#gocoffee #marcondes #atlas #slingui #uniguacu` nos passos.

### Atlas (T3)

- As outras barras encolhem para uma **faixa de contexto** no topo; a barra Atlas **expande** e vira o tronco "1 base".
- Palco por passo: base → 3 ramos (operações white label) · bloco "4 apps" **separado** → Play Store · App Store ·
  pipeline build → testes → distribuição com CodeMagic · GitHub Actions. **Nenhuma aresta cliente → app.**
- Texto: contexto, decisões e o que o gráfico não mostra (OAuth/OIDC, push, arquitetura modular, UX/UI, QA).
  Sai o bloco "Resultado".

### Capacidades (T4)

- Os clusters do Atlas colapsam em 3 pontos que pousam na **coluna Atlas** (Produto, Mobile, Arquitetura — o que
  `EVIDENCE` declara). Os nomes da faixa de contexto deslizam para virar os **cabeçalhos** UNIGUAÇU · Atlas · Slingui ·
  Marcondes (as 4 primeiras de `SOURCE_ORDER`); Go Coffee sai (sem evidência declarada). Colunas de projeto/lab/formação
  entram apagadas.
- Texto: 5 passos (título, 1 frase, "Onde aparece" com os links). A linha ativa enche; foco/hover num link acende a
  coluna. Sai a grade de cards no desktop.

### DevBox (T5)

- Linhas e colunas recuam **exceto a coluna DevBox** (pontos em Arquitetura e AI/Dev Tooling): a coluna **é** o trilho
  vertical; inspect → plan → init → up surgem sobre ela; o nó DevBox estacionado desde T2 acende.
- Passos: problema → construído → decisões (fronteira "produção" aparece; o fluxo termina antes dela) → estado
  (comandos auxiliares). Saem os chips `<code>`.

### Respiro

- O DevBox encolhe para um ponto que permanece; o palco aquieta. Spark + PDF Transcribe em **largura total, fluxo
  normal, reveal simples**. ≥ 1 viewport entre os picos.

### ClawDex (T6)

- O ponto remanescente se divide em Discord · agente · Linear GraphQL.

| Passo | Palco |
|---|---|
| Problema | Discord → agente ↔ Linear GraphQL |
| Construído | memória (fase · objetivo · riscos · briefing); leitura flui livre |
| Leitura ≠ mutação | mutação chega ao PREVIEW e ao portão fechado |
| **Pausa** | progresso da mutação **congela**; "WAITING FOR HUMAN / HUMAN REQUIRED" em destaque; o passo inteiro é um *hold* — o scroll segue, o diagrama não |
| Humano | nó **humano fora** da trilha do agente; linha de confirmação desce ao portão; só então ele abre: CONFIRMED |
| Execução + aprendizado | EXECUTE |

Invariante testada (layer e figura inline): `human` termina antes de `gateOpen`; nenhuma aresta agente → portão.

### Labs (T7 — desmontagem)

- Arestas recuam, nós apagam um a um, o palco esvazia enquanto a lista de Labs passa. Fim do track: o palco desgruda.

### Editorial e CTA

- Como penso, Sobre, Além do código: editorial, intensidade baixa (proposital). **Sobre:** a foto volta, revelada por
  duas linhas finas que desenham o recorte (desktop; mobile convencional), e o texto é reescrito (D3, §8).
- **CTA:** o arco de "evolução" + a seta de fechamento para "ideia" desenham pelo scroll; os 4 rótulos de fase em mono.
  Recupera a geometria do Hero sem repeti-lo.

---

## 6. Comprimento (1440×900; vh = viewport rolada)

| Trecho | Alvo | Trecho | Alvo |
|---|---|---|---|
| Hero (+T0) | 1,0 | Respiro | 1,1 |
| Provas (+T1) | 0,8 | ClawDex (+T6, hold) | 2,1 |
| Carreira (+T2) | 2,4 | Labs (+T7) | 0,8 |
| Atlas (+T3) | 1,7 | Como penso | 1,6 |
| Capacidades (+T4) | 1,8 | Sobre | 0,8 |
| DevBox (+T5) | 1,5 | Além do código + CTA + footer | 1,5 |
| | | **Total** | **≈ 19,1 vh** |

Regras: transições acontecem **enquanto o heading da próxima seção ou o primeiro passo atravessa** (nunca rolagem
vazia); nenhum trecho > 0,4 vh sem mudança visível; se uma cena pedir muito scroll para pouca informação, o texto é
comprimido, não o contrário. Medido em cada gate; teto 21.

---

## 7. Mobile e intermediário

| Cena | Estático (< 768 / reduced) | Intermediário (768–1199) |
|---|---|---|
| Hero | instrumento no estado final (sem intro/ambient/exit/parallax), pillars em chips, toggle oculto | 2 colunas, intro + ambient + toggle; sem exit, sem parallax |
| Provas | lista estática | reveal |
| Carreira | mapa vertical final + passos | mapa horizontal one-shot + passos |
| Atlas / DevBox / ClawDex | diagramas verticais finais + passos | horizontais one-shot + passos |
| Capacidades | passos com "Onde aparece" | matriz estática + passos |
| Demais | layout atual, reveal simples | idem |

Mesmo DOM de texto em todos os modos; os cortes de duplicação valem para todos.

---

## 8. Cortes de duplicação

| Corte | A informação fica em |
|---|---|
| Bloco "Resultado" do Atlas | provas + palco/figura + caption |
| Chrome de card nas experiências | passos (texto enxuto) |
| Grade de cards de capacidade (desktop) | passos com "Onde aparece" |
| Chips `<code>` do DevBox; "v1.0.0" no Estado | figura + caption; meta |
| Repetições de texto do Atlas/ClawDex que descrevem o gráfico | figura + caption |
| **Sobre:** recontagem de cargos, empresas, números e projetos | Experiência/Projetos. Fica: origem fora do código, o que aprendeu com operação e funil, o que gosta de construir, foco atual. Reescrita curta e editorial, sem fato novo. |
| Count-up das provas | valor estático |

Nenhum fato muda ou é acrescentado.

---

## 9. Acessibilidade

- Texto SSR carrega 100 % da informação; palco decorativo. Estático para sem JS, reduced, print, zoom 200 %.
- Uma representação por informação na árvore de a11y (layers `aria-hidden`; figuras inline mantêm `figcaption`).
- Ordem de Tab inalterada; pillars/toggle `inert` quando decompostos; teste: todo foco visível, opacidade efetiva > 0,
  fora do header.
- Scroll nativo: teclado, Page Up/Down, Espaço, Home/End, scrollbar, trackpad, deep links, Ctrl+F.
- Vestibular: escala ≤ 1,15 (exceto a redução do Hero), sem zoom-through, sem parallax > 40 px, rotação ≤ 30°.
- Forced colors: `CanvasText` / `Canvas` / `Highlight`.

## 10. Performance

- **Baseline: `540ffa2`.** Medir em cada gate: JS gz, CSS gz, main thread, TBT, CLS, nós de DOM, comprimento.
- Load: driver ~1–2 KB no bundle inicial; layers do palco em chunk lazy só no modo story (mobile e intermediário não
  baixam). Alvos: JS inicial ≤ +3 KB gz; chunk story ≤ 12 KB gz; CSS ≤ +6 KB gz; CLS 0; TBT sem regressão.
- Por frame: só `transform`, `opacity`, `stroke-dashoffset`, CSS vars; nada de `width/height/top/left`, filtros, blur,
  sombras ou `clip-path` animados; zero React render e zero layout read por frame.
- Scroll scriptado 1440, CPU 4×: 0 long tasks > 50 ms; mutações de DOM durante a rolagem só em `style` do palco e nos
  atributos de limiar.

## 11. Anime.js (D8)

Avaliado no S0 (v4.5.0; 40,3 KB gz completo; subconjunto estimado 15–25 KB gz, não medido). **Não adotado:** a
narrativa não exige morph de path; a arquitetura atual (progresso → CSS vars → SVG/DOM) mantém estado como função da
posição (refresh, deep link e testes determinísticos) e uma única descrição do estado final. Reabrir só diante de
limitação concreta, parando para reportar.

## 12. Arquivos

**Novos:** `components/story/story-track.tsx`, `story-stage.tsx` (client), `story-driver.ts`, `layers/*.tsx`,
`story-geometry.ts` (unit-testado), `styles/story.css`.

**Alterados:** `app/page.tsx`, `app/layout.tsx` (bootstrap), `lib/motion/policy.ts`/`store.ts`, Hero
(`hero-section`, `hero-instrument`, `instrument-stage`, `instrument.css`), provas, experiência + `career-map` +
`experience-card`, capacidades + `evidence-matrix` + `capability-card`, projetos + `project-card`, diagramas
(geometria exportada; scrub removido), `scroll-progress`/`diagrams.css` (one-shot só intermediário), Sobre, CTA +
`cycle-arc`, i18n (chaves reestruturadas, fatos inalterados), testes.

## 13. Testes

- **Unit:** paridade do bootstrap (`data-story`); mapeamentos do palco só com respaldo em `evidence.ts`/`career.ts`;
  faixas das cenas dentro de [0, 1] e sequenciais; invariante do ClawDex na layer.
- **E2E:** matriz de modos (1199/1200, altura 599/600, reduced ao vivo, sem JS, print, resize 1440 → 900 → 1440);
  palco sticky do Hero ao fim dos Labs; determinismo (mesmas vars chegando por cima, por baixo e por reload na
  posição); deep link em cada âncora; Tab completo com foco visível; Page Up/Down, Home/End; ClawDex hold/portão/humano;
  Atlas sem cliente → app; DevBox sem cruzar produção; ausência dos blocos cortados; axe em várias posições;
  mobile final e sem animação do sistema; scroll scriptado sem long tasks e com mutações limitadas; baselines visuais.

## 14. Riscos

| Risco | Mitigação |
|---|---|
| Comprimento | orçamento por cena (§6), medido a cada gate |
| 1200 px: matriz de 11 colunas e gantt na área do palco | coordenadas no canvas do instrumento; rótulos mono pequenos; validar 1200/1366/1440/1920 |
| Interativos no palco (pillars, toggle) | `inert` por limiar + teste de foco |
| Layers lazy em reload no meio | marca de pendência + revelação após a 1ª escrita |
| Repaint de SVG no WebKit | layers pequenas; medir |
| Sensação de slides | proibido trocar cena por fade total; cada transição tem ao menos um elemento que viaja |

---

## 19. Execução

Milestone único; gates são **validação**, não autorização. Verde → segue. Vermelho → corrige.

| Etapa | Conteúdo | Gate |
|---|---|---|
| S1 | Infra: modos, track, rig/palco sticky, driver, pose imersiva do Hero e T0, fallbacks, medição de comprimento | ≥1200, sticky, progresso, deep link, refresh, teclado, Page Up/Down, reduced, intermediário/estático, sem JS, resize; projeção ≤ 20–21 vh |
| S2 | Hero → Provas → Carreira → Atlas | continuidade sem reset; light/dark, pt/en, 1200/1366/1440/1920 |
| S3 | Capacidades → DevBox → Spark/PDF → ClawDex | evidência real; Atlas sem relação inventada; DevBox sem cruzar produção; gate humano real |
| S4 | Labs → editorial → CTA; Sobre reescrito; auditoria final de duplicação | intensidade decrescente; duplicação |
| S5 | QA completo (lento, rápido, scrollbar, Page Up/Down, Home/End, deep links, refresh, resize, reduced ao vivo, 1199↔1200, CPU 4×, zoom 200 %) + performance vs `540ffa2` | Gate Final 2.5 |
