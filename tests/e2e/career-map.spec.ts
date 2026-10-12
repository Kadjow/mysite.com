import { expect, test, type Page } from "@playwright/test";
import { LOCALES, setLocale } from "./fixtures";

const lanesOf = (page: Page) =>
  page.locator(".career-map__bars li").evaluateAll((els) =>
    Object.fromEntries(els.map((el) => [el.querySelector("a")!.getAttribute("href")!, getComputedStyle(el).getPropertyValue("--lane").trim()])),
  );

for (const locale of LOCALES) {
  test(`mapa ${locale}: 5 barras-link com nome e período`, async ({ page, context }) => {
    await setLocale(context, locale);
    // The map is the timeline of the mid/static tiers (the story stage draws its own).
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");
    const links = page.locator(".career-map__bars a");
    await expect(links).toHaveCount(5);
    for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
    await expect(page.locator('.career-map__bars a[href="#atlas"]')).toHaveAccessibleName(/Atlas.*2024.*2026/);
    await expect(page.locator('.career-map__bars a[href="#marcondes"]')).toHaveAccessibleName(/Marcondes.*2024/);
  });
}

test("coexistência vira trilhas paralelas (não sequência)", async ({ page }) => {
  await page.goto("/");
  const lane = await lanesOf(page);
  expect(lane["#atlas"]).not.toBe(lane["#slingui"]);
  expect(lane["#gocoffee"]).not.toBe(lane["#atlas"]);
  expect(lane["#atlas"]).not.toBe(lane["#uniguacu"]);
});

test("natureza não depende só de cor: tracejado + legenda", async ({ page }) => {
  await page.goto("/");
  const dashed = await page
    .locator('.career-map__bars li[data-kind="operations"] a')
    .first()
    .evaluate((el) => getComputedStyle(el, "::before").borderTopStyle);
  expect(dashed).toBe("dashed");
  await expect(page.locator(".career-map__legend [data-kind]")).toHaveCount(2);
  await expect(page.locator('.career-map__bars a[href="#uniguacu"]')).toContainText(/atual|present/);
});

// The interactive text of every bar must stay visible and legible (spec 5.4): never overlapping another
// label, never leaving the map, never clipped, whatever the bar length (UNIGUAÇU ~6 months, Marcondes 7).
for (const locale of LOCALES) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`mapa: textos legíveis, sem sobreposição nem corte @ ${width}px (${locale})`, async ({ page, context }) => {
      await setLocale(context, locale);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const result = await page.evaluate(() => {
        const plotEl = document.querySelector(".career-map__plot")!;
        const plot = plotEl.getBoundingClientRect();
        const vertical = getComputedStyle(plotEl).borderTopWidth === "0px";
        const items = [...document.querySelectorAll<HTMLElement>(".career-map__bars li")].map((li) => {
          const a = li.querySelector("a")!;
          const text = li.querySelector<HTMLElement>(".career-map__text")!;
          return { id: a.getAttribute("href")!, bar: a.getBoundingClientRect(), text: text.getBoundingClientRect(), el: text };
        });
        const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const problems: string[] = [];
        for (const item of items) {
          if (item.text.width < 8 || item.text.height < 8) problems.push(`${item.id}: texto sem área`);
          if (item.text.left < plot.left - 1 || item.text.right > plot.right + 1) problems.push(`${item.id}: texto fora do mapa`);
          if (item.el.scrollWidth > item.el.clientWidth + 1) problems.push(`${item.id}: texto cortado`);
          for (const other of items) {
            if (other === item) continue;
            if (hit(item.text, other.text)) problems.push(`${item.id}: texto sobrepõe o de ${other.id}`);
            if (hit(item.text, other.bar)) problems.push(`${item.id}: texto sobrepõe a barra de ${other.id}`);
            if (hit(item.bar, other.bar)) problems.push(`${item.id}: barra sobrepõe a de ${other.id}`);
          }
          if (vertical && (item.text.bottom > item.bar.bottom + 1 || item.text.right > item.bar.right + 1)) {
            problems.push(`${item.id}: texto vaza da barra vertical`);
          }
        }
        return problems;
      });
      expect(result).toEqual([]);
    });
  }
}

test("barras curtas penduram o rótulo fora da barra no desktop (texto continua alcançável)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const id of ["#uniguacu", "#marcondes"]) {
    const { bar, text } = await page.locator(`.career-map__bars a[href="${id}"]`).evaluate((a) => ({
      bar: a.getBoundingClientRect().toJSON(),
      text: a.querySelector(".career-map__text")!.getBoundingClientRect().toJSON(),
    }));
    expect(text.width, id).toBeGreaterThan(bar.width * 0.7); // the label does not fit the short bar: it hangs outside
    await expect(page.locator(`.career-map__bars a[href="${id}"] .career-map__name`)).toBeVisible();
  }
});
