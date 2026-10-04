import { expect, test } from "@playwright/test";
import { LOCALES, WIDTHS, findOverflow, setLocale } from "./fixtures";

for (const locale of LOCALES) {
  for (const width of WIDTHS) {
    test(`@smoke sem overflow acidental ${locale} @ ${width}px`, async ({ page, context }) => {
      test.fail(width === 320, "EXPECTED-FAIL[E0→E1b]: overflow mascarado pela raiz (header: div.flex.items-center.gap-2 [173..375 / 320] — botões PT/EN, tema e menu)");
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
