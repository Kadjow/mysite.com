import { expect, test } from "@playwright/test";
import { LOCALES, collectPageErrors, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  test(`@smoke carrega em ${locale} sem erros de runtime`, async ({ page, context }) => {
    await setLocale(context, locale);
    const errors = collectPageErrors(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
}
