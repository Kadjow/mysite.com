# Gate S4 — Labs → editorial → CTA · Sobre · auditoria de duplicação

Build medido: working tree de S4 sobre `a7044d3` (S3). A intensidade cai de propósito: o palco desmonta e as seções
editoriais seguem em fluxo normal.

## Escopo entregue

- **T7 Labs (desmontagem)** (`labs` 0–0,8): o ClawDex do palco roda o próprio desenho **ao contrário**. As arestas
  recuam e os nós apagam um a um, na ordem inversa em que entraram (EXECUTE → portão → humano → … → Discord · agente
  · Linear). Sai o fade placeholder do S3 (`kx`). O invariante continua valendo na volta: o portão fecha antes de a
  linha humana recuar. Em 0,8 o palco está vazio (`data-scene-end`) e, no fim do track, desgruda. A lista de Labs
  fica na coluna de texto, ao lado do palco que desmonta.
- **Sobre (D3)**:
  - **auditoria semântica**: saem os parágrafos que recontavam cargo atual, empresas e trajetória (Atlas, Slingui,
    UNIGUAÇU/UniScale), já contados na Experiência. Ficam, sem alteração e sem fato novo: a origem fora do código
    (operação, funil), o que gosta de construir e o foco atual. Ficha técnica e citação inalteradas;
  - **a foto volta**: a mesma que se recolheu em T1, com o recorte desenhado por duas linhas finas (cantos opostos)
    e a foto assentando em seguida. One-shot fora do static; static, print e sem JS mostram o estado final.
    Decorativa (`alt=""`): a descrição já está na foto do Hero.
- **CTA**: o arco "evolução" e a seta de fechamento até "ideia" **desenham pelo scroll** no tier story (CSS
  `view-timeline` nativo no card, sem JS e sem dependência). Os 4 rótulos de fase em mono acendem em ordem. Mid:
  one-shot. Static, print e sem suporte a view timelines: estado final.
  - Detalhe de implementação: o card do CTA corta o conteúdo (`overflow: hidden`), o que o torna o scroll container
    de tudo dentro dele. Por isso a timeline é do próprio card, e todas as faixas terminam antes do ponto máximo
    alcançável no fim da página (~28% do range `contain`). Testado: no fim da página, o arco está completo.
- Como penso e Além do código: sem mudança (intensidade baixa, proposital).

## Auditoria de duplicação (blueprint §8)

| Corte | Estado |
|---|---|
| Bloco "Resultado" do Atlas | feito em S2 (provas + palco/figura + caption) |
| Chrome de card nas experiências | feito em S2 (passos) |
| Grade de cards de capacidade (desktop) | feito em S3 (story: passos sem chrome, links "Onde aparece"; tabela fora) |
| Chips `<code>` do DevBox | feito em S3 (comandos na figura e na caption) |
| "v1.0.0" no Estado do DevBox | **feito em S4** (fica na meta e na prova) |
| Repetições de texto do Atlas/ClawDex que descrevem o gráfico | revisado: o que ficou são os passos que dirigem o palco (decisões, contexto); nenhum bloco descreve o desenho |
| Sobre: recontagem de cargos, empresas, números e projetos | **feito em S4** |
| Count-up das provas | feito em S2 |

Nenhum fato mudou ou foi acrescentado.

## Screenshots (`shots/`)

`story-1440-labs-0.1` · `labs-0.45` · `labs-0.75` (desmontagem) · `story-1440-sobre` (foto + recorte) ·
`story-1440-cta` (arco completo no fim da página) · `static-390-sobre` · `static-390-cta`.

## Medições

| Métrica | S3 `a7044d3` | S4 |
|---|---|---|
| Bundle estático JS gz | 225 578 B | 225 577 B |
| Bundle estático CSS gz | 23 934 B | 24 310 B (+376) |
| JS carregado na abertura (desktop / mobile, gz) | 176 814 / 170 776 B | 176 812 / 170 774 B |
| CSS carregado (gz) | 24 097 B | 24 476 B (+379) |
| Nós de DOM (story / mid e static) | 1 685 / 1 482 | 1 694 / 1 491 |

Comprimento (pt-BR):

| Viewport | Tier | S3 | S4 |
|---|---|---|---|
| 1920×1080 | story | 12,98 vh | 13,13 vh |
| 1440×900 | story | 15,37 vh | 15,54 vh (alvo 18–20, teto 21) |
| 1366×768 | story | 17,94 vh | 18,14 vh |
| 1200×800 | story | 17,54 vh | 17,86 vh |
| 1024×768 | mid | 16,78 vh | 16,88 vh |
| 390×844 | static | 22,11 vh | 21,90 vh |

O Sobre ficou mais curto; a foto ocupa a coluna lateral, que já existia.

## Performance

Mesmo harness dos gates S2/S3 (GPU raster, 1440×900). Medição feita só no que o S4 muda, contra o contrafactual no
mesmo build e na mesma sessão: Labs → fim da página, com o ClawDex desmontando × sem ele (o comportamento do S3,
que escondia o ClawDex no início dos Labs) × CTA sem as animações de scroll.

| config | frame 1× | style 1× | main 1× | long tasks 1× | frame 4× | long tasks 4× |
|---|---|---|---|---|---|---|
| S4 | 10,3 | 230 | 1 903 | 0 | 18,0 | 8 |
| sem ClawDex nos Labs (≈ S3) | 9,3 | 217 | 2 084 | 0 | 14,9 | 6 |
| CTA estático | — | — | — | — | 13,8 | 9 |

Custo da desmontagem: +13 ms de style no trecho inteiro a 1×, sem long task. As animações do CTA não mudam nada
mensurável. Os números a 4× nesse trecho curto estão dentro do ruído da máquina (alternância 6–9 long tasks).

## Testes

`tsc` limpo · lint limpo · 46/46 unit.

E2E novos ou alterados:

- **T7**: `--p` do ClawDex só diminui pelos Labs até 0; o portão aberto implica a linha humana completa (na volta);
  sem fade (opacidade das camadas = 1);
- **janelas de cena**: o ClawDex é visível em labs 0,4 e as camadas saem em 0,9;
- **fim da página**: DevBox final e ClawDex desmontado (`--p` 0); de volta ao topo, inicial;
- **CTA**: desenha pelo scroll (na entrada, dashoffset > 0,5; no fim da página, 0) e mostra as 4 fases;
  `aria-hidden` no wrapper;
- **Sobre**: nenhuma recontagem (pt/en), foto com `alt=""`, 2 linhas de recorte, estado final após o reveal.

Suíte completa, uma vez: **273/279**. As 6 falhas eram 5 `Test timeout` e uma troca de idioma que não completou em
5 s, com a máquina sob carga (11,5 min de suíte). Re-rodadas isoladas com 1 worker, junto com `projects.spec` após
o corte do "v1.0.0": **29/29**. Specs de fechamento e forced-colors (chromium + webkit-smoke): 11/11.
