import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, runningSystemAnimations } from "./fixtures";

const STORAGE_KEY = "dag-ambient-motion";

const ambientPlayState = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.querySelector('[data-layer="graduation"]')!).animationPlayState);

const AMBIENT = ["instrument-orbit", "instrument-playhead", "instrument-phase-active", "instrument-label-active", "instrument-halo"];

// The one-shot intro keeps running with MOTION OFF (spec §2.7); ambient assertions wait for it to end.
const introDone = (page: Page) =>
  expect
    .poll(() =>
      page.evaluate(
        (ambient) =>
          document
            .querySelector("[data-stage]")!
            .getAnimations({ subtree: true })
            .filter((a) => a.playState === "running" && !ambient.includes((a as CSSAnimation).animationName)).length,
        AMBIENT,
      ),
    )
    .toBe(0);

const playheadRotate = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.querySelector('[data-layer="playhead"]')!).rotate);

test("toggle: aria-pressed, pausa imediata, persistência após reload", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /^Motion/ });
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => ambientPlayState(page)).toBe("running");
  await introDone(page);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(await ambientPlayState(page)).toBe("paused");
  expect(await runningSystemAnimations(page, "[data-ambient-loop]")).toEqual([]);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-ambient", "off");
  await expect(page.getByRole("button", { name: /^Motion/ })).toHaveAttribute("aria-pressed", "false");
  await introDone(page);
  expect(await runningSystemAnimations(page, "[data-ambient-loop]")).toEqual([]);
});

test("desligar durante a sessão congela o frame atual (sem reset)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // Past the intro: the playhead is travelling.
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-layer="playhead"]')!.getAnimations()[0]?.currentTime ?? 0), { timeout: 5000 }).toBeGreaterThan(2000);
  await page.getByRole("button", { name: /^Motion/ }).click();
  const frozen = await playheadRotate(page);
  await expect.poll(() => playheadRotate(page)).toBe(frozen);
  expect(frozen).not.toBe("315deg");
});

test("carregar com ambiente OFF mostra o estado estacionado (playhead em evolução)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((key) => localStorage.setItem(key, "off"), STORAGE_KEY);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-ambient", "off");
  await expect(page.locator('[data-layer="playhead"]')).toHaveCSS("rotate", "315deg");
  await expect(page.locator('[data-phase-glow="evolve"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-phase-glow="idea"]')).toHaveCSS("opacity", "0");
});

test("sem JS: toggle oculto (não há ambiente para pausar)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".motion-toggle")).toBeHidden();
  await context.close();
});

test("primeira visita com reduced motion: sem flash de ambiente", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const samples: string[] = [];
    (window as unknown as { __ambientSamples: string[] }).__ambientSamples = samples;
    const tick = () => {
      const el = document.querySelector('[data-layer="graduation"]');
      if (el) samples.push(getComputedStyle(el).animationName);
      if (samples.length < 30) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { __ambientSamples: string[] }).__ambientSamples.length >= 30);
  const samples = await page.evaluate(() => (window as unknown as { __ambientSamples: string[] }).__ambientSamples);
  expect(samples.every((name) => name === "none")).toBe(true);
});

test("reduced motion: contrato do sistema no Hero (nada roda, identidade, playhead em evolução)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(await runningSystemAnimations(page, "[data-stage]")).toEqual([]);
  await expect(page.locator(".instrument-rotor")).toHaveCSS("transform", "none");
  await expect(page.locator('[data-layer="playhead"]')).toHaveCSS("rotate", "315deg");
});

test("ambiente pausa fora do viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect.poll(() => ambientPlayState(page)).toBe("paused");
});

test("saída por scroll aplica transform no desktop (sem pin: a página rola normalmente)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 500));
  await expect.poll(() => page.locator(".instrument-rotor").evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  expect(await page.evaluate(() => window.scrollY)).toBe(500);
  await expect(page.locator("h1")).toHaveCSS("transform", "none");
});

test("pillar em hover: halo do nó fixado acende e a linha até a foto desenha", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator('[data-pillar="mobile"] a').hover();
  await expect(page.locator('[data-node="mobile"] [data-halo]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-node="web"] [data-halo]')).toHaveCSS("opacity", "0");
  await expect(page.locator('[data-node="mobile"] [data-connect]')).toHaveCSS("stroke-dashoffset", /^0(px|%)?$/);
});

test("mobile: intro fica pendente fora da dobra e toca ao entrar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await page.goto("/");
  const stage = page.locator("[data-stage]");
  await expect(stage).toHaveAttribute("data-intro", "pending");
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute("data-intro", "play");
  await expect.poll(() => page.locator("[data-phase]").first().evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset)), { timeout: 5000 }).toBe(0);
});

test("mobile: com ambiente OFF o playhead one-shot ainda percorre o ciclo e estaciona em evolução", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await page.addInitScript((key) => localStorage.setItem(key, "off"), STORAGE_KEY);
  await page.goto("/");
  const playhead = page.locator('[data-layer="playhead"]');
  await expect(playhead).toHaveCSS("animation-name", "instrument-playhead-once");
  await page.locator("[data-stage]").scrollIntoViewIfNeeded();
  await expect.poll(() => playheadRotate(page), { timeout: 9000 }).toBe("315deg");
});

test("mobile: chips continuam visíveis quando o instrumento chega ao centro da tela", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".hero-instrument").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect.poll(() => page.locator(".instrument-pillars").evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThanOrEqual(0.9);
});

test("teclado alcança o toggle depois dos pillars", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const order: string[] = [];
  for (let i = 0; i < 25; i += 1) {
    await page.keyboard.press("Tab");
    order.push(await page.evaluate(() => (document.activeElement?.closest("[data-pillar]") ? "pillar" : document.activeElement?.classList.contains("motion-toggle") ? "toggle" : "")));
  }
  expect(order.indexOf("toggle")).toBeGreaterThan(order.lastIndexOf("pillar"));
});

test("@smoke sem erros de runtime com pointer e scroll", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.mouse.move(1100, 400);
  await page.mouse.move(1150, 450);
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
