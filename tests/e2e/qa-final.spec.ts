import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { LOCALES, collectPageErrors, findOverflow, setLocale } from "./fixtures";

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(60);
  }
}

test("teclado: do início ao fim alcança todos os controles reais, na ordem do documento", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const stops: string[] = [];
  for (let i = 0; i < 160; i += 1) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      return el.getAttribute("href") ?? el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30) ?? el.tagName;
    });
    if (stop) stops.push(stop);
  }
  const expected = [
    "#conteudo", // skip link
    "#experiencia", // hero CTA
    "#uniguacu", "#atlas", "#capacidades-product", "#clawdex", // hero pillars
    "#devbox", // proof
    "#marcondes", // map bar
    "#spark", "#pdfTranscribe", // matrix column headers
  ];
  for (const stop of expected) expect(stops, `Tab alcança ${stop}`).toContain(stop);
  expect(stops.some((s) => /github\.com\/Kadjow\/(Post\.IA|formAPI)/i.test(s))).toBe(true); // labs
  // The matrix links come after the map bars, in document order.
  expect(stops.indexOf("#marcondes")).toBeLessThan(stops.indexOf("#spark"));
});

for (const locale of LOCALES) {
  test(`console sem erro nem aviso (inclui hidratação) ${locale}, desktop e mobile, com motion completo`, async ({ page, context }) => {
    test.setTimeout(90_000); // two full scrolls of the page (desktop story + mobile)
    await setLocale(context, locale);
    const messages: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") messages.push(`${m.type()}: ${m.text()}`);
    });
    const errors = collectPageErrors(page);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await scrollThrough(page);
      await page.waitForLoadState("networkidle");
    }
    expect(errors).toEqual([]);
    expect(messages.filter((m) => !/Download the React DevTools/i.test(m))).toEqual([]);
  });
}

// Short viewports, landscape phones, and 200% zoom (a 1280px window at 200% is a 640px viewport).
for (const viewport of [{ width: 1024, height: 500 }, { width: 568, height: 320 }, { width: 640, height: 400 }, { width: 320, height: 568 }]) {
  test(`sem overflow em ${viewport.width}×${viewport.height} (viewport curta, deitado, zoom 200%)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const result = await findOverflow(page);
    expect(result.scrollOverflow).toBe(false);
    expect(result.elements).toEqual([]);
    // Interactive map and matrix text is still there.
    await expect(page.locator(".career-map__name").first()).toBeVisible();
  });
}

test("resize entre breakpoints: sem overflow e uma única orientação de diagrama na árvore", async ({ page }) => {
  await page.goto("/");
  for (const width of [1440, 390, 1024, 768, 1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(150);
    const result = await findOverflow(page);
    expect(result.scrollOverflow, `${width}px`).toBe(false);
    expect(result.elements, `${width}px`).toEqual([]);
    const visible = await page.evaluate(() =>
      // The story stage's own drawing is decorative (aria-hidden): only the inline figures count.
      [...document.querySelectorAll(".diagram")]
        .filter((fig) => !fig.closest('[aria-hidden="true"]'))
        .map((fig) => [...fig.querySelectorAll("[data-orientation]")].filter((el) => getComputedStyle(el).display !== "none").length),
    );
    expect(visible, `${width}px`).toEqual([1, 1, 1]);
  }
});

test("localStorage bloqueado: a página inteira continua íntegra", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await scrollThrough(page);
  // Story tier: the capability relations live in the "Onde aparece" links (the stage draws the matrix).
  await expect(page.locator(".capability-evidence").first()).toBeVisible();
  await expect(page.locator(".capability-evidence li")).toHaveCount(18);
  expect(errors.filter((e) => !/theme|storage/i.test(e))).toEqual([]);
});

// Axe on the fully revealed page with full motion (the existing axe spec runs with reduced motion).
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]] as const) {
  for (const scheme of ["light", "dark"] as const) {
    test(`axe com motion completo e página revelada: ${name} ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await scrollThrough(page);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(1500);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length} nós`)).toEqual([]);
    });
  }
}
