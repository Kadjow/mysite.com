import { expect, test } from "@playwright/test";
import { headerBottom } from "./fixtures";

test.use({ viewport: { width: 1440, height: 900 } });

test("primeiro Tab foca o skip link", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1b]: skip link inexistente");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("href", "#conteudo");
});

test("foco nunca fica escondido sob o header sticky", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1b]: html sem scroll-padding-top (E1b) e scroll-smooth incondicional, ignora reduced motion (E1a); foco cai sob o header");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const problems: string[] = [];
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      return { inHeader: !!el.closest("header"), top: r.top, label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40) };
    });
    if (!info || info.inHeader) continue;
    if (info.top < (await headerBottom(page)) - 1) problems.push(info.label);
  }
  expect(problems).toEqual([]);
});
