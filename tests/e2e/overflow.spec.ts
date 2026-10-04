import { expect, test } from "@playwright/test";
import { LOCALES, WIDTHS, findOverflow, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  for (const width of WIDTHS) {
    test(`@smoke sem overflow acidental ${locale} @ ${width}px`, async ({ page, context }) => {
      await setLocale(context, locale);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const result = await findOverflow(page);
      expect.soft(result.scrollOverflow, "documento rola horizontalmente").toBe(false);
      expect(result.elements).toEqual([]);
    });
  }
}
