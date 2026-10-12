import { expect, test, type Page } from "@playwright/test";
import { BASE_URL, effectivelyHiddenText, headerBottom, runningSystemAnimations } from "./fixtures";

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 500) {
    // Instant: html is scroll-behavior: smooth under full motion; this test is about Reveal, not scrolling.
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll('[data-reveal="pending"]')]
          .filter((el) => el.getClientRects().length > 0)
          .every((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9),
    );
  }
}

/** Pending reveals that are rendered (the story tier hides the career map and the Atlas figure: they never enter). */
const renderedPending = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('[data-reveal="pending"]')].filter((el) => el.getClientRects().length > 0).length);

test("acima da dobra fica 'instant'; abaixo fica 'pending' até entrar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // Rendered elements only: in the story tier the stage draws the career map and the Atlas figure (display: none).
  const states = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => ({ state: el.dataset.reveal, above: el.getBoundingClientRect().top < window.innerHeight })),
  );
  expect(states.filter((s) => s.above).every((s) => s.state === "instant")).toBe(true);
  expect(states.filter((s) => !s.above).every((s) => s.state === "pending")).toBe(true);
  await scrollThrough(page);
  await expect.poll(() => renderedPending(page)).toBe(0);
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
  await expect.poll(() => renderedPending(page)).toBe(0);
  await expect.poll(() => effectivelyHiddenText(page)).toEqual([]);
});

// Blueprint §8: no count-up. The proof values are plain text, final from the first paint, with or without JS.
test("provas mostram o valor final, com e sem JS", async ({ browser }) => {
  const expected = ["4", "3", "300+", "DevBox v1.0.0"];
  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({ javaScriptEnabled, viewport: { width: 1024, height: 768 } });
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/`);
    await expect(page.locator(".proof-rail__value")).toHaveText(expected);
    await context.close();
  }
});
