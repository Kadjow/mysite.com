import assert from "node:assert/strict";
import { test } from "node:test";

import { CAPABILITIES, EVIDENCE, SOURCES, SOURCE_ORDER, type CapabilityId } from "../../src/data/evidence.ts";
import { enUS } from "../../src/i18n/locales/en-US.ts";
import { ptBR } from "../../src/i18n/locales/pt-BR.ts";

const LOCALES = [["pt-BR", ptBR], ["en-US", enUS]] as const;

// PHASE B — the strings were removed from i18n; the derived text is frozen here (same values proven in phase A).
const FROZEN = {
  "pt-BR": {
    web: "UNIGUAÇU · Slingui · PDF Transcribe",
    mobile: "Atlas · Spark · formAPI",
    product: "Atlas · Slingui · UNIGUAÇU · Marcondes · ClawDex",
    architecture: "Atlas · Slingui · DevBox",
    ai: "ClawDex · Post.IA · DevBox · Pós-graduação em Engenharia de IA Aplicada (UNIPDS, em andamento)",
  },
  "en-US": {
    web: "UNIGUAÇU · Slingui · PDF Transcribe",
    mobile: "Atlas · Spark · formAPI",
    product: "Atlas · Slingui · UNIGUAÇU · Marcondes · ClawDex",
    architecture: "Atlas · Slingui · DevBox",
    ai: "ClawDex · Post.IA · DevBox · Graduate program in Applied AI Engineering (UNIPDS, in progress)",
  },
} as const;

for (const [locale, content] of LOCALES) {
  test(`${locale}: evidências derivadas permanecem idênticas às originais`, () => {
    for (const id of Object.keys(CAPABILITIES) as CapabilityId[]) {
      const derived = EVIDENCE[id].map((source) => content.evidenceSources[source].name).join(" · ");
      assert.equal(derived, FROZEN[locale][id], `capacidade ${id}`);
    }
  });
}

test("integridade: toda fonte usada existe, aparece nas colunas e tem nome nos dois locales", () => {
  const used = new Set(Object.values(EVIDENCE).flat());
  for (const source of used) {
    assert.ok(SOURCES[source], source);
    assert.ok(SOURCE_ORDER.includes(source), source);
    for (const [, content] of LOCALES) assert.ok(content.evidenceSources[source].name, source);
  }
  assert.equal(new Set(SOURCE_ORDER).size, SOURCE_ORDER.length);
  assert.deepEqual([...used].sort(), [...SOURCE_ORDER].sort());
});

test("toda capacidade tem ao menos uma evidência; 18 relações no total", () => {
  for (const [id, sources] of Object.entries(EVIDENCE)) assert.ok(sources.length > 0, id);
  assert.equal(Object.values(EVIDENCE).flat().length, 18);
});
