import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LOCALES, setLocale } from "./fixtures";

// Mid tier (768–1199): the table. The story tier (≥ 1200) draws the matrix on the stage and keeps the links (below).
const MID = { width: 1024, height: 768 };

test("mid: tabela semântica, tags ocultas (uma representação na árvore)", async ({ page }) => {
  await page.setViewportSize(MID);
  await page.goto("/");
  const table = page.getByRole("table");
  await expect(table).toBeVisible();
  await expect(table.getByRole("rowheader")).toHaveCount(5);
  await expect(table.getByRole("columnheader")).toHaveCount(11);
  await expect(page.locator(".capability-evidence").first()).toBeHidden();
  // 18 relations, exactly the ones that used to be written by hand in the cards.
  expect(await table.locator("td[data-yes]").count()).toBe(3 + 3 + 5 + 3 + 4);
});

test("matriz: cada célula tem texto acessível (estado), dentro de linha e coluna nomeadas", async ({ page, context }) => {
  await setLocale(context, "en-US");
  await page.setViewportSize(MID);
  await page.goto("/");
  await expect(page.locator('tr[data-row="web"] td[data-col="uniguacu"]')).toHaveText("evidence");
  await expect(page.locator('tr[data-row="web"] td[data-col="atlas"]')).toHaveText("no evidence");
});

for (const locale of LOCALES) {
  test(`mobile ${locale}: tags visíveis (mesmas relações), tabela fora da árvore`, async ({ page, context }) => {
    await setLocale(context, locale);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(page.locator(".capability-evidence").first()).toBeVisible();
    // Same relations as the matrix: 18 tags in total across the five cards.
    await expect(page.locator(".capability-evidence li")).toHaveCount(18);
  });
}

test("cabeçalhos de coluna com âncora são links; os demais, texto", async ({ page }) => {
  await page.setViewportSize(MID);
  await page.goto("/");
  const linked = await page.locator(".evidence-matrix thead th a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(linked).toEqual(["#uniguacu", "#atlas", "#slingui", "#marcondes", "#devbox", "#clawdex", "#spark", "#pdfTranscribe"]);
  for (const href of linked) await expect(page.locator(href!)).toHaveCount(1);
});

test("hover em uma coluna acende os pontos com o accent de cada linha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const dot = (row: string, col: string) =>
    page.locator(`tr[data-row="${row}"] td[data-col="${col}"] .evidence-matrix__dot`).evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await dot("mobile", "atlas");
  await page.locator('th[data-col="atlas"] a').hover();
  await expect.poll(() => dot("mobile", "atlas")).not.toBe(before);
  // Another column is untouched.
  expect(await dot("web", "uniguacu")).toBe(before);
});

test("deep link do pillar Produto: linha destacada e visível junto do card", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#capacidades-product");
  const row = page.locator('tr[data-row="product"]');
  expect(await row.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
  const inView = await row.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= window.innerHeight;
  });
  expect(inView).toBe(true);
});

for (const viewport of [{ width: 1024, height: 500 }, { width: 844, height: 390 }]) {
  test(`deep link do pillar Produto em viewport curta ${viewport.width}×${viewport.height}: o card aterrissa na tela`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#capacidades-product");
    const top = await page.locator("#capacidades-product").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeLessThan(viewport.height - 200);
  });
}

test("IA: linha tracejada com rótulo de aprofundamento", async ({ page }) => {
  await page.setViewportSize(MID);
  await page.goto("/");
  const row = page.locator('tr[data-row="ai"]');
  await expect(row).toHaveCSS("border-top-style", "dashed");
  await expect(row.locator(".evidence-matrix__tag")).toBeVisible();
});

test("matriz sem violações axe (light e dark)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page }).include(".evidence-matrix-wrap").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}`), scheme).toEqual([]);
  }
});

test("story: a tabela sai; os links \"Onde aparece\" carregam as 18 relações, uma vez; o palco é decorativo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".story-layers")).toHaveCount(1);
  await expect(page.getByRole("table")).toHaveCount(0);
  const evidence = page.locator(".capability-evidence li");
  await expect(evidence).toHaveCount(18);
  await expect(page.locator(".capability-evidence").first()).toBeVisible();
  // The stage draws the same relations (14 dots + the 4 proof nodes standing on their cells), out of the a11y tree.
  await expect(page.locator(".story-matrix__dot")).toHaveCount(14);
  await expect(page.locator(".story-node")).toHaveCount(4);
  await expect(page.locator(".story-layers")).toHaveAttribute("aria-hidden", "true");
  // IA stays "em aprofundamento" in the text.
  await expect(page.locator('[data-seg="cap-ai"]')).toContainText(/aprofundamento|deepening/i);
});

test("story: matriz sem violações axe (light e dark)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    await page.locator("#capacidades").scrollIntoViewIfNeeded();
    const { violations } = await new AxeBuilder({ page }).include("#capacidades").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.length}`), scheme).toEqual([]);
  }
});
