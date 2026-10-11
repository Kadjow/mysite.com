import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 900 } });

test("aria-current acompanha a seção visível", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#projetos");
  await expect(page.locator('header nav a[aria-current="location"]')).toHaveAttribute("href", "#projetos");
  await page.goto("/#sobre");
  await expect(page.locator('header nav a[aria-current="location"]')).toHaveAttribute("href", "#sobre");
});

test("aria-current some ao voltar ao Hero e em seção fora do menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#experiencia");
  const current = page.locator('header nav a[aria-current="location"]');
  await expect(current).toHaveAttribute("href", "#experiencia");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(current).toHaveCount(0);
  await expect(page.locator("header .nav-indicator")).toHaveCount(0);
  await page.evaluate(() => document.getElementById("alem-do-codigo")!.scrollIntoView({ behavior: "instant" }));
  await expect(current).toHaveCount(0);
});

test("indicador de seção ativa existe, é decorativo e acompanha o link", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#capacidades");
  const link = page.locator('header nav a[aria-current="location"]');
  await expect(link).toHaveAttribute("href", "#capacidades");
  const indicator = page.locator("header .nav-indicator");
  await expect(indicator).toHaveAttribute("aria-hidden", "true");
  const [l, i] = await Promise.all([link.boundingBox(), indicator.boundingBox()]);
  expect(Math.abs(i!.x - l!.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(i!.width - l!.width)).toBeLessThanOrEqual(1);
});

test.describe("mobile", () => {
  // isMobile: overlay scrollbars, so opening the sheet (body overflow hidden) does not reflow the page.
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("item ativo marcado no sheet", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // Keyboard, not click(): Playwright's scrollIntoView on the sticky header would move the page under test.
    await page.getByRole("button", { name: /menu/i }).first().focus();
    await page.keyboard.press("Enter");
    await page.evaluate(() => document.getElementById("projetos")!.scrollIntoView());
    await expect(page.locator('#site-header-mobile-nav a[aria-current="location"]')).toHaveAttribute("href", "#projetos");
  });
});

test("provas são links para a origem real", async ({ page }) => {
  await page.goto("/");
  const hrefs = await page.locator(".proof-rail a").evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(["#atlas", "#atlas", "#uniguacu", "#devbox"]);
});

test("provas: destino aparece no hover (desktop) e o valor tem texto acessível", async ({ page }) => {
  await page.goto("/");
  const third = page.locator(".proof-rail a").nth(2);
  await third.hover();
  await expect(third.locator(".proof-rail__destination")).toHaveCSS("opacity", "1");
  await expect(third).toHaveAccessibleName(/300\+/);
});
