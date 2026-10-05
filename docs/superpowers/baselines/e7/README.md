# E7 e Gate D — Como penso, Sobre, Comunidade, CTA, footer

## O que mudou

- **Como penso (L1):** lista editorial com índice mono `01–06` (a ordem real), título, hairline que desenha ao entrar e evidência em label mono; heading `position: sticky` à esquerda no desktop (CSS nativo, sem pin). O item "estudando" usa hairline tracejada + label (não só cor).
- **Sobre (L1):** citação em Fraunces como protagonista; "Dados" virou ficha técnica `<dl>` (label mono + valor + hairline), só com os 4 dados reais.
- **Comunidade (L1):** nó cyan "atual" só no DevParaná (fev. 2025 – atual); períodos em mono. Escotismo neutro.
- **CTA (L2):** o único eco direto do dial, o arco `evolução → ideia` (`CycleArc`, geometria do Hero recortada), desenha ao entrar; sem glows, sem gradiente de texto, sem sombra colorida no hover. Links mantêm o hover/foco do botão.
- **Footer:** sem mudança (já tem hairline superior).
- Regras de print para as hairlines e o arco (estado final).

## G9 (validação visual)

Aprovado contra a spec: heading sticky + lista editorial lê como o resto do sistema (hairline, mono, sem card); a ficha técnica substitui o card sem perder dado; nada decorativo sem referente (o nó "atual" corresponde a um período real em curso).

## Gate D — percurso da homepage inteira

Percorrida em desktop e mobile, light/dark, pt/en (capturas por seção em `e3`–`e7`, páginas inteiras em `e5/screens` e `e7/full-*`). Intensidade medida contra a spec:

| Seção | Esperado | Observado |
|---|---|---|
| Hero | forte | instrumento + saída por scroll + handoff |
| Provas / Experiência | moderada | trilho com hairlines que desenham; barras do mapa crescem uma vez |
| Atlas | forte | `--p` ligado ao scroll (desktop), vertical one-shot no mobile |
| Capacidades | moderada | matriz estática; só o hover de coluna acende accents |
| DevBox | forte | trilho + playhead + fronteira |
| Respiro | calma | interlúdio com 2 cards sem sombra, ≥ 1 viewport até o ClawDex |
| ClawDex | forte | portão humano |
| Como penso / Sobre / Comunidade | calmo | só Reveal e hairlines |
| CTA | fecha o ciclo | arco `evolução → ideia` |

Nenhuma seção parece de outro site (mesmos hairlines, mono, tokens); nenhuma animação puramente decorativa (cada uma desenha ou revela algo real). Sem correções pendentes para a E8.

## Testes

`tests/e2e/closing.spec.ts` (8): lista 01–06 e heading sticky (desktop) / não sticky (< 1024px), `<dl>` com 4 dados nos dois locales, nó "atual" único, CTA sem glow e com arco `aria-hidden`, arco no estado final sem JS e em reduced, hairline do footer. Suíte completa: 200 passed (Chromium + WebKit smoke).
