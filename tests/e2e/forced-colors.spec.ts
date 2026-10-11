import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";

test.use({ viewport: { width: 1440, height: 900 } });

test("alto contraste: instrumento, mapa, diagramas e matriz continuam visíveis", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/");
  for (const selector of ["[data-phase]", ".atlas-diagram [data-edge]", ".devbox-diagram [data-edge]", ".clawdex-diagram [data-edge]", ".cycle-arc path"]) {
    const stroke = await page.locator(selector).first().evaluate((el) => getComputedStyle(el).stroke);
    expect(stroke, selector).not.toMatch(/none|transparent|rgba\(0, 0, 0, 0\)/);
  }
  // Boxes keep a visible border (the map bars, the proof rail) and the matrix dots keep a visible fill.
  const bar = await page.locator(".career-map__bars a").first().evaluate((el) => getComputedStyle(el, "::before").borderTopColor);
  expect(bar).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  const dot = await page.locator(".evidence-matrix td[data-yes] .evidence-matrix__dot").first().evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(dot).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  mkdirSync("docs/superpowers/baselines/e8/screens", { recursive: true });
  await page.screenshot({ path: "docs/superpowers/baselines/e8/screens/forced-colors-1440.jpg", fullPage: true, type: "jpeg", quality: 60 });
});
