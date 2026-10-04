import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors } from "./fixtures";

const readPolicy = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    return { js: root.hasAttribute("data-js"), motion: root.dataset.motion, ambient: root.dataset.ambient };
  });

test("@smoke bootstrap publica a política mesmo com o bundle bloqueado", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
});

test("primeira visita com reduced motion começa com ambiente off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "off" });
});

test("preferência salva prevalece só no eixo ambiente", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("dag-ambient-motion", "on"));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "on" });
});

test("mudança de reduced motion com a página aberta", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => readPolicy(page)).toEqual({ js: true, motion: "reduced", ambient: "off" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
});

test("blocked storage: localStorage que lança não quebra a página", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error("SecurityError");
    };
    Storage.prototype.setItem = () => {
      throw new Error("SecurityError");
    };
  });
  const errors = collectPageErrors(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(await readPolicy(page)).toEqual({ js: true, motion: "full", ambient: "on" });
  expect(errors).toEqual([]);
});

test.describe("scroll-behavior segue a política", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  const scrollBehavior = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);

  test("@smoke reduced: html é auto e a âncora pousa imediatamente", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(await scrollBehavior(page)).toBe("auto");
    await page.locator('header a[href="#capacidades"]').first().click();
    // Sampled right after the click: no smooth-scroll in flight, so the position is already final.
    const first = await page.evaluate(() => window.scrollY);
    expect(first).toBeGreaterThan(0);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await page.evaluate(() => window.scrollY)).toBe(first);
    expect(await page.evaluate(() => document.querySelector("#capacidades")!.getBoundingClientRect().top)).toBeLessThan(200);
  });

  test("no-preference: html é smooth", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    // Smooth is enabled only once the motion layer has hydrated (initial deep-link jump stays instant).
    await expect.poll(() => scrollBehavior(page)).toBe("smooth");
  });
});
