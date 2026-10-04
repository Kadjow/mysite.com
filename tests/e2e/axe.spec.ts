import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import knownRules from "./axe-baseline.json" with { type: "json" };
import { LOCALES, effectivelyHiddenText, setLocale } from "./fixtures";

const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } } as const;

for (const locale of LOCALES) {
  for (const scheme of ["light", "dark"] as const) {
    for (const [name, viewport] of Object.entries(VIEWPORTS)) {
      test(`axe ${locale} ${scheme} ${name}: zero critical/serious novos`, async ({ page, context }) => {
        await setLocale(context, locale);
        await page.setViewportSize(viewport);
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.goto("/");
        // Axe only evaluates contrast of visible content: prove nothing is hidden by opacity.
        expect(await effectivelyHiddenText(page)).toEqual([]);
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const blocking = violations
          .filter((v) => v.impact === "critical" || v.impact === "serious")
          .filter((v) => !(knownRules as string[]).includes(v.id))
          .map((v) => `${v.id}: ${v.nodes.length} nós`);
        expect(blocking).toEqual([]);
      });
    }
  }
}
