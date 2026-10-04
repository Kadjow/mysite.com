# Gate Hero — checklist (Milestone Mode: gate de validação)

Revisão do orquestrador (Opus) contra a spec §3, sobre `9ab6e92`. Evidência: `hero/`, `video/`, `README.md` e os testes citados.

| Item | Resultado | Evidência / observação |
|---|---|---|
| Composição desktop (1.1fr/0.9fr, ~34rem, sangria contida em `data-bleed`) | ✅ | `hero/desktop-*.jpg`; `overflow.spec` 320–1440 sem overflow |
| Composição tablet (2 col, labels flutuantes) | ✅ | `hero/tablet.jpg`. Labels do flanco esquerdo ficam do lado de fora (`data-side`), sem colidir com a foto nem com "release" |
| Composição mobile (texto → instrumento → chips 44px → toggle) | ✅ | `hero/mobile-*.jpg`, `hero/mobile-320.jpg`; `hero-structure.spec` (≥44px, 200%) |
| Viewport baixo (instrumento menor, sem handoff) | ✅ | `hero/short-landscape.jpg`: instrumento abaixo da dobra na coluna direita; handoff oculto |
| Foto (recorte, visível no 1º paint, sem opacity 0) | ✅ | `hero-structure.spec` (bundle bloqueado), `sizes` explícito, avif/webp |
| Ciclo legível `ideia → build → release → evolução` | ✅ | Ordem horária a partir do topo; ticks maiores **fixos** nas fronteiras (fora da graduação que gira) |
| Seta de fechamento compreensível | ✅ | Arco interno com ponta em chevron, evolução → ideia |
| Pillars não parecem fases | ✅ | Ângulos fora das fronteiras e dos pontos médios (unit); ciclo de 16 s ≠ 12 s do playhead |
| Ambiente imperceptível em < 3 s; nada de spinner/radar/HUD | ✅ | `video/hero-cycle.webm`: graduação a 120 s/volta; uma fase realçada por vez; halo sutil; sem números nem telemetria |
| Playhead lido como narrativo | ✅ | Começa estacionado em "evolução" e chega em "ideia" ao fim do intro; o glow acompanha (sem duas fases acesas) |
| Cyan dominante; accents só em nó/halo | ✅ | Labels de pillar em foreground (texto ≥ 4,5:1); accent só no ponto do chip e no halo |
| AI em aprofundamento | ✅ | Pillar IA → `#clawdex`; sem selo de especialidade no Hero |
| Light / dark; pt-BR / en-US | ✅ | `hero/desktop-light|dark`, `mobile-pt|en`; axe 8 cenários |
| Reduced motion (sistema), inclusive trocado com a página aberta | ✅ | `hero-motion.spec` (contrato reduced), `motion-policy.spec` (troca ao vivo) |
| Toggle mouse e teclado; `aria-pressed`; persistência; sem flash | ✅ | `hero-motion.spec`: toggle, reload, "sem flash", Tab depois dos pillars, congela o frame atual, load OFF = estacionado |
| NVDA anuncia "Motion — animação ambiente, alternância, pressionado" | ⏳ | Nome e estado verificados na árvore de acessibilidade (`getByRole('button', {name: /^Motion/})` + `aria-pressed`). Leitura real com NVDA fica no checklist manual da E8 (§5.8) |
| Sem JS | ✅ | `hero-structure.spec`: ciclo desenhado, playhead em evolução; toggle oculto |
| Bundle bloqueado | ✅ | `hero-structure.spec`, `nojs.spec` |
| Deep link / âncoras dos pillars | ✅ | `anchors.spec` (`#uniguacu #atlas #capacidades-product #clawdex`) |
| Resize atravessando breakpoints | ✅ | `hero-structure.spec` (pillars alcançáveis) |
| Alto contraste (forced-colors) | ✅ | `hero/forced-colors.jpg`: strokes CanvasText, nós Highlight, toggle legível |
| Zoom 200% | ✅ | `hero-structure.spec` (labels interativos visíveis, sem sobreposição) |
| Impressão | ✅ | `reveal.spec` print: estado final estático sem intro/saída |
| Performance | ✅ | `README.md` §3: A/B na mesma sessão, todos os orçamentos de main thread ok; LCP absoluto pendente desde a E0 (§5) |
| G3 — limitações do framer-motion | ✅ nenhuma | Só hooks; carregado sob demanda |

**Veredito: Gate Hero VERDE.** Pendências que não bloqueiam: NVDA real (E8 §5.8) e o LCP absoluto (E8).
