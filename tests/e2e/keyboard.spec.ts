import { expect, test } from "@playwright/test";
import { headerBottom, setLocale } from "./fixtures";

test.use({ viewport: { width: 1440, height: 900 } });

test("primeiro Tab foca o skip link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("href", "#conteudo");
});

test("skip link leva o próximo Tab para dentro do conteúdo", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.locator(":focus");
  await expect(skip).toHaveAttribute("href", "#conteudo");
  // toBeVisible() accepts the 1×1 sr-only box: assert the real, revealed box instead.
  const box = await skip.boundingBox();
  expect(box?.width).toBeGreaterThan(40);
  expect(box?.height).toBeGreaterThanOrEqual(24);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => !!document.activeElement?.closest("main"))).toBe(true);
});

test("foco nunca fica escondido sob o header sticky", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const problems: string[] = [];
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      // Fixed elements (the skip link, stacked above the header) never scroll under it.
      const fixed = getComputedStyle(el).position === "fixed";
      return { inHeader: !!el.closest("header") || fixed, top: r.top, label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40) };
    });
    if (!info || info.inHeader) continue;
    if (info.top < (await headerBottom(page)) - 1) problems.push(info.label);
  }
  expect(problems).toEqual([]);
});

// Below 400px the brand link shows only the "DAG" monogram; its accessible name must stay complete.
for (const [locale, home] of [["pt-BR", "início"], ["en-US", "home"]] as const) {
  for (const width of [320, 390, 400, 420, 1440]) {
    test(`link da marca mantém nome acessível completo @ ${width}px (${locale})`, async ({ page, context }) => {
      await setLocale(context, locale);
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const brand = page.locator('header a[href="#inicio"]');
      await expect(brand).toHaveAccessibleName(
        width < 640 ? `DAG Diogo Gulhak — ${home}` : new RegExp(`^DAG Diogo Gulhak .+ — ${home}$`),
      );
      const nameBox = await brand.getByText("Diogo Gulhak").boundingBox();
      if (width < 400) expect(nameBox?.width ?? 0).toBeLessThanOrEqual(1);
      else expect(nameBox?.width ?? 0).toBeGreaterThan(40);
    });
  }
}
