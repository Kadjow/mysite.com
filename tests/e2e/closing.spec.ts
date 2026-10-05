import { expect, test } from "@playwright/test";
import { LOCALES, setLocale } from "./fixtures";

test("Como penso: lista ordenada 01–06 e heading sticky no desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".thinking__list > li")).toHaveCount(6);
  const indexes = await page.locator(".thinking__index").allTextContents();
  expect(indexes).toEqual(["01", "02", "03", "04", "05", "06"]);
  await expect(page.locator(".thinking__heading > *")).toHaveCSS("position", "sticky");
  // Only the studying item is dashed and labelled.
  await expect(page.locator(".thinking__studying")).toHaveCount(1);
});

test("Como penso: heading não é sticky abaixo de 1024px", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  await expect(page.locator(".thinking__heading > *")).not.toHaveCSS("position", "sticky");
});

for (const locale of LOCALES) {
  test(`Sobre ${locale}: ficha técnica como <dl> com 4 dados reais`, async ({ page, context }) => {
    await setLocale(context, locale);
    await page.goto("/");
    await expect(page.locator(".about-spec dt")).toHaveCount(4);
    await expect(page.locator(".about-spec dd")).toHaveCount(4);
  });
}

test("Comunidade: só DevParaná ganha o nó 'atual' (período em curso)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#alem-do-codigo .community-current")).toHaveCount(1);
  await expect(page.locator("#alem-do-codigo .community-current").locator("xpath=..")).toContainText(/atual|present/);
});

test("CTA: arco decorativo fora da árvore, sem glow nem gradiente de texto", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#contato .cycle-arc")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("#contato .blur-3xl")).toHaveCount(0);
  await expect(page.locator("#contato h2")).not.toHaveCSS("color", "rgba(0, 0, 0, 0)");
});

test("CTA: arco no estado final sem JS e em reduced", async ({ browser }) => {
  for (const options of [{ javaScriptEnabled: false }, { reducedMotion: "reduce" as const }]) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    const offsets = await page.locator("#contato .cycle-arc path").evaluateAll((els) => els.map((el) => getComputedStyle(el).strokeDashoffset));
    expect(offsets.map((o) => parseFloat(o))).toEqual([0, 0]);
    await context.close();
  }
});

test("rodapé: hairline superior", async ({ page }) => {
  await page.goto("/");
  const border = await page.locator("footer").first().evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(parseFloat(border)).toBeGreaterThanOrEqual(1);
});
