import { expect, test, type Page } from "@playwright/test";
import { BASE_URL, effectivelyHiddenText, headerBottom, runningSystemAnimations } from "./fixtures";

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 500) {
    // Instant: html is scroll-behavior: smooth under full motion; this test is about Reveal, not scrolling.
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForFunction(
      () => [...document.querySelectorAll('[data-reveal="pending"]')].every((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9),
    );
  }
}

test("acima da dobra fica 'instant'; abaixo fica 'pending' até entrar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const states = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")].map((el) => ({
      state: el.dataset.reveal,
      above: el.getBoundingClientRect().top < window.innerHeight,
    })),
  );
  expect(states.filter((s) => s.above).every((s) => s.state === "instant")).toBe(true);
  expect(states.filter((s) => !s.above).every((s) => s.state === "pending")).toBe(true);
  await scrollThrough(page);
  await expect.poll(() => page.locator('[data-reveal="pending"]').count()).toBe(0);
  await expect.poll(() => effectivelyHiddenText(page)).toEqual([]);
});

test("reduced motion: nada fica escondido e nenhuma animação do sistema roda", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await effectivelyHiddenText(page)).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // Contract: only our system (Reveal etc.), not a global document.getAnimations().
  expect(await runningSystemAnimations(page, "[data-reveal]")).toEqual([]);
});

const DEEP_LINK_TARGETS = ["#experiencia", "#capacidades", "#projetos", "#como-penso", "#sobre", "#contato", "#uniguacu", "#atlas", "#slingui", "#devbox"];
const DEEP_LINK_VIEWPORTS = [
  { width: 1280, height: 720 },
  { width: 390, height: 844 },
];

for (const viewport of DEEP_LINK_VIEWPORTS) {
  for (const target of DEEP_LINK_TARGETS) {
    test(`deep link ${target} @ ${viewport.width}px: visível imediatamente, sem fade, abaixo do header`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/${target}`);
      await page.waitForLoadState("networkidle");
      // Everything inside the reveal zone must have been revealed as "instant" (no pending, no fade-in).
      const states = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
          .filter((n) => {
            const rect = n.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < window.innerHeight * 0.9;
          })
          .map((n) => n.dataset.reveal),
      );
      expect(states.length).toBeGreaterThan(0);
      expect(states).toEqual(states.map(() => "instant"));
      const top = await page.locator(target).evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual((await headerBottom(page)) - 1);
      expect(top).toBeLessThan(viewport.height);
    });
  }
}

test("print media shows everything", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.emulateMedia({ media: "print" });
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("locale switch keeps content visible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "en-US" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await scrollThrough(page);
  await expect.poll(() => page.locator('[data-reveal="pending"]').count()).toBe(0);
  await expect.poll(() => effectivelyHiddenText(page)).toEqual([]);
});

test("CountUp sem JS mostra o valor final", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/`);
  await expect(page.locator("main").getByText("300+", { exact: false }).first()).toBeVisible();
  // CountUp renders <span class="… tabular-nums">; without JS it must hold the final value, never 0.
  await expect(page.locator("main span.tabular-nums", { hasText: /^0\+?$/ })).toHaveCount(0);
  await expect(page.locator("main span.tabular-nums").first()).not.toHaveText("0");
  await context.close();
});
