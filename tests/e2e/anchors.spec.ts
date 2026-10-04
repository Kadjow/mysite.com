import { expect, test } from "@playwright/test";
import { headerBottom } from "./fixtures";

const NAV_TARGETS = ["#experiencia", "#capacidades", "#projetos", "#como-penso", "#sobre", "#contato"];
const CONTENT_TARGETS = ["#uniguacu", "#atlas", "#slingui", "#devbox", "#clawdex", "#capacidades-product"];

test.use({ viewport: { width: 1440, height: 900 } });

for (const target of [...NAV_TARGETS, ...CONTENT_TARGETS]) {
  test(`âncora ${target} existe e não fica sob o header`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${target}`);
    const el = page.locator(target);
    await expect(el).toHaveCount(1);
    const top = await el.evaluate((node) => node.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
  });
}
