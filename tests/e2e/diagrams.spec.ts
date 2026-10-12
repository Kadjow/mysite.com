import { expect, test, type Page } from "@playwright/test";
import { runningSystemAnimations } from "./fixtures";

const pOf = (page: Page, selector: string) =>
  page.locator(`${selector} .diagram-canvas`).evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")));

/** Scrolls (instantly: smooth scrolling is on under full motion) so the canvas top sits at `fraction` of the viewport. */
const placeCanvas = (page: Page, selector: string, fraction: number) =>
  page.locator(`${selector} .diagram-canvas`).evaluate((el, f) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * f, behavior: "instant" });
  }, fraction);

test("Atlas: figure com caption factual; uma orientação na árvore de a11y", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const figure = page.locator(".atlas-case .atlas-diagram");
  await expect(figure.locator("figcaption")).toContainText(/3 clientes|3 clients/);
  await expect(figure.locator('[data-orientation="horizontal"]')).toBeHidden();
  await expect(figure.locator('[data-orientation="vertical"]')).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 800 });
  await expect(figure.locator('[data-orientation="vertical"]')).toBeHidden();
  await expect(figure.locator('[data-orientation="horizontal"]')).toBeVisible();
});

test("Atlas: só fatos agregados; nenhuma aresta cliente/base → apps", async ({ page }) => {
  await page.goto("/");
  for (const orientation of ["horizontal", "vertical"]) {
    const edges = await page
      .locator(`.atlas-case .atlas-diagram [data-orientation="${orientation}"] [data-edge]`)
      .evaluateAll((els) => els.map((el) => `${el.getAttribute("data-from")}>${el.getAttribute("data-to")}`));
    expect(edges.sort(), orientation).toEqual(
      [
        "base>fork",
        "fork>client-1",
        "fork>client-2",
        "fork>client-3",
        "apps>play",
        "apps>apple",
        "step-1>step-2",
        "step-2>step-3",
      ].sort(),
    );
    // Nothing reaches the "apps" block; it only leaves it (towards the two stores).
    expect(edges.filter((e) => e.endsWith(">apps"))).toEqual([]);
    expect(edges.filter((e) => /^(base|fork|client-\d)>/.test(e) && /apps|play|apple/.test(e))).toEqual([]);
  }
});

test("story: o Atlas do palco desenha as mesmas arestas (nenhuma aresta cliente/base → apps)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const stage = page.locator(".story-atlas [data-edge]");
  await expect(stage.first()).toBeAttached();
  const edges = await stage.evaluateAll((els) => els.map((el) => `${el.getAttribute("data-from")}>${el.getAttribute("data-to")}`));
  const inline = await page
    .locator('.atlas-case .atlas-diagram [data-orientation="horizontal"] [data-edge]')
    .evaluateAll((els) => els.map((el) => `${el.getAttribute("data-from")}>${el.getAttribute("data-to")}`));
  expect(edges.sort()).toEqual(inline.sort());
  expect(edges.filter((e) => e.endsWith(">apps"))).toEqual([]);
});

test("sem JS e reduced: diagrama no estado final (--p = 1)", async ({ browser }) => {
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  const page1 = await nojs.newPage();
  await page1.goto("/");
  expect(await pOf(page1, ".atlas-case .atlas-diagram")).toBe(1);
  await nojs.close();
  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const page2 = await reduced.newPage();
  await page2.goto("/");
  expect(await pOf(page2, ".atlas-case .atlas-diagram")).toBe(1);
  await page2.locator(".atlas-case .atlas-diagram").scrollIntoViewIfNeeded();
  expect(await runningSystemAnimations(page2, ".diagram")).toEqual([]);
  await reduced.close();
});

test("print: diagrama no estado final", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  expect(await pOf(page, ".atlas-case .atlas-diagram")).toBe(1);
});

/** Puts a story segment's progress at `p` (instant scroll). */
const toSeg = (page: Page, seg: string, p: number) =>
  page.evaluate(([seg, p]) => {
    const el = document.querySelector<HTMLElement>(`[data-seg="${seg}"]`)!;
    let top = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
    const header = document.querySelector("header")!.offsetHeight;
    window.scrollTo({ top: top + Number(p) * el.offsetHeight - (header + (window.innerHeight - header) * 0.5), behavior: "instant" });
  }, [seg, p] as const);

// Story tier: the stage draws the figures; their --p follows the scroll (reversible, a function of the position).
test("story: --p do DevBox no palco acompanha o scroll (e é reversível)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".story-devbox")).toHaveCount(1);
  await expect(page.locator("#projetos .devbox-diagram .diagram-canvas")).toBeHidden();
  await toSeg(page, "devbox-built", 0);
  await expect.poll(() => pOf(page, ".story-devbox")).toBeLessThan(0.3);
  const early = await pOf(page, ".story-devbox");
  await toSeg(page, "devbox-built", 1);
  await expect.poll(() => pOf(page, ".story-devbox")).toBeGreaterThan(early + 0.4);
  await toSeg(page, "devbox-built", 0);
  await expect.poll(() => pOf(page, ".story-devbox")).toBe(early);
});

test("story: rolar rápido até o fim deixa o DevBox no estado final e o ClawDex desmontado (T7); voltar ao topo, no inicial", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".story-devbox")).toHaveCount(1);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect.poll(() => pOf(page, ".story-devbox")).toBe(1);
  await expect.poll(() => pOf(page, ".story-clawdex")).toBe(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => pOf(page, ".story-devbox")).toBe(0);
  await expect.poll(() => pOf(page, ".story-clawdex")).toBe(0);
});

test("mobile: one-shot por in-view, termina no estado final", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await placeCanvas(page, ".atlas-case .atlas-diagram", 0.4);
  await expect.poll(() => pOf(page, ".atlas-case .atlas-diagram"), { timeout: 8000 }).toBe(1);
});

test("resize desktop→mobile: a figura inline volta, no estado final", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".story-devbox")).toHaveCount(1);
  await expect(page.locator("#projetos .devbox-diagram .diagram-canvas")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#projetos .devbox-diagram .diagram-canvas")).toBeVisible();
  await expect.poll(() => pOf(page, "#projetos .devbox-diagram")).toBe(1);
});

test("estado final completo: em --p = 1 todo nó, aresta e rótulo está inteiro", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const partial = await page.locator(".atlas-case .atlas-diagram [data-orientation]").evaluateAll((frames) =>
    frames.flatMap((frame) => [
      ...[...frame.querySelectorAll("[data-node]")].filter((el) => Number(getComputedStyle(el).opacity) < 0.999).map(() => "node"),
      ...[...frame.querySelectorAll("[data-edge]")].filter((el) => Math.abs(parseFloat(getComputedStyle(el).strokeDashoffset)) > 0.001).map(() => "edge"),
      ...[...frame.querySelectorAll(".diagram-labels li")].filter((el) => Number(getComputedStyle(el).opacity) < 0.999).map(() => "label"),
    ]),
  );
  expect(partial).toEqual([]);
});
