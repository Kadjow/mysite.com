# E8 — Checklist manual (spec §5.8)

Build: `9dURHNe8qISc9cca9kO8S` (HEAD `e2f6d57` + E8). ✅ = verificado nesta sessão (como e com que evidência); ⏳ = depende de uma pessoa com o recurso real, não executado.

| # | Item | Status | Como / evidência |
|---|---|---|---|
| 1 | Teclado do início ao fim | ✅ | `qa-final.spec.ts` › teclado: 160 Tabs, alcança skip link, CTA, 4 pillars, provas, barras do mapa, cabeçalhos da matriz, labs e contato, na ordem do documento. `keyboard.spec.ts`: foco nunca sob o header sticky. `header.spec.ts`: sheet por teclado |
| 2 | NVDA + Chrome (figcaptions, tabela, toggle `aria-pressed`, `aria-current`) | ⏳ | Não executado: sem leitor de tela no ambiente do agente. Coberto **por proxy** na árvore de acessibilidade: figcaptions factuais (`hero-structure`, `diagrams`, `projects`), `<table>` com `scope` e texto por célula (`capabilities`), `aria-pressed` (`hero-motion`), `aria-current="location"` (`header`), axe 0 violações. **Pendência para o usuário** |
| 3 | Reduced motion ligado e trocado com a página aberta | ✅ | `motion-policy.spec.ts` (troca de `S` ao vivo: intro/Reveal/diagrama vão ao estado final; ambiente só segue se `U` ausente); `nojs.spec.ts` › reduced |
| 4 | JS desabilitado / bundle bloqueado | ✅ | `nojs.spec.ts` (Chromium + WebKit): todo `[data-reveal]` com opacity 1, diagramas e arco em `--p = 1`, toggle oculto; `motion-policy` › bundle bloqueado |
| 5 | Zoom 200%, 320px, celular deitado | ✅ | `qa-final.spec.ts`: 640×400 (1280 a 200%), 568×320 (deitado), 1024×500 (viewport baixa), 320×568, sem overflow por bounds; `overflow.spec.ts` 320/390/400/420/768/1024/1440 × pt/en (Chromium + WebKit) |
| 6 | Alto contraste do Windows | ✅ emulado / ⏳ real | `forced-colors.spec.ts` (`forcedColors: active`): strokes do dial, Atlas, DevBox, ClawDex e arco do CTA, borda das barras do mapa e preenchimento dos pontos da matriz visíveis; `screens/forced-colors-1440.jpg`. Teste no Windows real com tema de contraste: **pendência para o usuário** |
| 7 | Contraste medido nos dois temas | ✅ | `tests/unit/contrast.test.ts` (12 pares de tokens, light/dark); axe `color-contrast` em pt/en × light/dark × mobile/desktop, com reduced (`axe.spec`) e com motion completo + página revelada (`qa-final`): 0 violações; `axe-baseline.json` = `[]` |

## Revisão "label com referente real" (spec §0.1, §9.3)

| Lugar | Labels / estados | Referente |
|---|---|---|
| Hero | `ideia · build · release · evolução`; pillars Web/Mobile/Produto/IA; `MOTION ON/OFF` | fases do título; links para `#uniguacu #atlas #capacidades-product #clawdex`; estado real do ambiente. Ticks menores declarados como graduação sem medição (spec §3.2); playhead narrativo, não estado |
| Provas | 4 apps publicados · 3 operações white label · 300+ páginas · DevBox v1.0.0 | i18n/fatos canônicos; cada prova é link para a fonte |
| Mapa temporal | Go Coffee, Marcondes, Atlas, Slingui, UNIGUAÇU + períodos | `src/data/career.ts`; períodos derivados por `formatPeriod` (equivalência provada); trilhas por sobreposição real |
| Atlas | `1 base → 3 clientes`; `4 apps → Play Store · App Store`; `build → testes → distribuição` (CodeMagic · GitHub Actions) | fatos agregados; nenhuma aresta cliente → app (E2E `diagrams`) |
| Matriz | 5 capacidades × fontes; IA "em aprofundamento" | `src/data/evidence.ts` (18 relações; equivalência com o i18n antigo provada em `evidence.test.ts`) |
| DevBox | `inspect → plan → init → up`; `doctor · fidelity · down · reset`; fronteira `produção` | comandos reais do DevBox; fronteira = decisão "nunca conecta à produção"; sem terminal nem logs |
| ClawDex | Discord, agente/memória, Linear (GraphQL), leitura/mutação, `PREVIEW → AGUARDANDO HUMANO → CONFIRMADO → EXECUÇÃO`, `HUMANO` | arquitetura real; humano fora da pista do agente, portão só abre depois da linha humana (`projects.spec`, varredura de `--p`) |
| Como penso | `01–06`; item de agentes "em estudo" | ordem real dos princípios; tracejado + label (não só cor) |
| Sobre / Comunidade | ficha técnica (4 dados); DevParaná "atual" | dados do i18n; período em curso real |
| CTA | arco `evolução → ideia` | fecha o ciclo do Hero; `aria-hidden`, sem dado |

Nenhum número, versão, coordenada, percentual ou contador decorativo encontrado.
