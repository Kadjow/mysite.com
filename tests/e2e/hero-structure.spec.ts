import { expect, test } from "@playwright/test";
import { LOCALES, collectPageErrors, findOverflow, runningSystemAnimations, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  test(`@smoke instrumento ${locale}: figure, caption e pillars reais`, async ({ page, context }) => {
    await setLocale(context, locale);
    await page.goto("/");
    const figure = page.locator("figure.hero-instrument");
    await expect(figure).toHaveAccessibleName(/(Ciclo de trabalho|Work cycle)/);
    const links = figure.locator(".instrument-pillars a");
    await expect(links).toHaveCount(4);
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
  });
}

test("headline e foto visíveis no primeiro paint (sem depender do bundle)", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCSS("opacity", "1");
  await expect(page.locator(".instrument-photo img")).toBeVisible();
});

test("sem JS: ciclo desenhado e playhead estacionado em evolução", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const offsets = await page.locator("[data-phase]").evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).strokeDashoffset)));
  expect(offsets).toEqual([0, 0, 0, 0]);
  await expect(page.locator('[data-layer="playhead"]')).toHaveCSS("rotate", "315deg");
  await context.close();
});

test("estático: nenhuma animação do sistema no Hero", async ({ page }) => {
  // With full motion the ambient runs by design (E2b); the static contract is the reduced one.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await runningSystemAnimations(page, "[data-stage]")).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`hero dentro dos limites @ ${width}px (sangria só no desktop)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect((await findOverflow(page)).elements).toEqual([]);
    for (const link of await page.locator(".instrument-pillars a").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
}

test("resize keeps pillars reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const link of await page.locator(".instrument-pillars a").all()) {
    await expect(link).toBeVisible();
  }
});

test("texto ampliado (200%): labels interativos continuam visíveis e sem sobreposição", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const boxes = [];
  for (const link of await page.locator(".instrument-pillars a").all()) {
    await expect(link).toBeVisible();
    boxes.push((await link.boundingBox())!);
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i], b = boxes[j];
      expect(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height).toBe(false);
    }
  }
});

test("teclado alcança os 4 pillars depois dos CTAs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => (document.activeElement?.closest("[data-pillar]") ? "pillar" : document.activeElement?.getAttribute("href") ?? "")));
  }
  expect(order.indexOf("pillar")).toBeGreaterThan(order.lastIndexOf("#contato"));
  expect(order.filter((x) => x === "pillar")).toHaveLength(4);
});

test("@smoke sem erros de runtime com o instrumento", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
