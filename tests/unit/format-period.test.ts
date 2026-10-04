import assert from "node:assert/strict";
import { test } from "node:test";

import { CAREER } from "../../src/data/career.ts";
import { formatPeriod } from "../../src/lib/format-period.ts";
import { enUS } from "../../src/i18n/locales/en-US.ts";
import { ptBR } from "../../src/i18n/locales/pt-BR.ts";

// Migration proof: the strings that were shown before the periods became derived (phase A compared them
// against the i18n values; the i18n copies are gone, so the proven values are frozen here).
const CURRENT = {
  "pt-BR": {
    uniguacu: "mai. 2026 – atual",
    atlas: "nov. 2024 – mai. 2026",
    slingui: "jan. 2025 – mar. 2026",
    marcondes: "fev. – ago. 2024",
    gocoffee: "nov. 2022 – dez. 2024",
  },
  "en-US": {
    uniguacu: "May 2026 – present",
    atlas: "Nov 2024 – May 2026",
    slingui: "Jan 2025 – Mar 2026",
    marcondes: "Feb – Aug 2024",
    gocoffee: "Nov 2022 – Dec 2024",
  },
} as const;

for (const [locale, content] of [["pt-BR", ptBR], ["en-US", enUS]] as const) {
  test(`${locale}: períodos derivados = strings atuais`, () => {
    for (const item of CAREER) {
      assert.equal(formatPeriod(item.start, item.end, content.time.months, content.time.present), CURRENT[locale][item.id], item.id);
    }
  });
}
