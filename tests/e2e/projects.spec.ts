import { expect, test, type Page } from "@playwright/test";
import { LOCALES, setLocale } from "./fixtures";

const setP = (page: Page, selector: string, p: number) =>
  page.locator(`${selector} .diagram-canvas`).evaluate((el, value) => (el as HTMLElement).style.setProperty("--p", String(value)), p);

// The inline figures (#projetos); the story stage draws its own copies (story.spec.ts).
const H = '#projetos .clawdex-diagram [data-orientation="horizontal"]';

/** How far the gate bars have moved apart (px in user space); 0 = closed. */
const gateOpen = (page: Page) =>
  page.locator(`${H} [data-gate-bar="a"]`).evaluate((el) => {
    const t = getComputedStyle(el).translate;
    const numbers = (t.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    return t === "none" ? 0 : numbers.reduce((sum, n) => sum + Math.abs(n), 0);
  });

/** Fraction of the human confirmation line that is drawn (1 = it has arrived at the gate). */
const humanLine = (page: Page) =>
  page.locator(`${H} [data-human-line]`).evaluate((el) => {
    // Computed values may come back as "calc(0.55px)", "3e-16px" or "0%": read the first number.
    const match = /-?\d*\.?\d+(?:e-?\d+)?/i.exec(getComputedStyle(el).strokeDashoffset);
    return 1 - Math.min(1, Math.max(0, match ? parseFloat(match[0]) : 0));
  });

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("ClawDex: ordem semântica dos estados e confirmação humana explícita no DOM", async ({ page, context }) => {
    for (const locale of LOCALES) {
      await setLocale(context, locale);
      await page.goto("/");
      const frame = page.locator(H);
      const states = await frame.locator("[data-state]").evaluateAll((els) => els.map((el) => el.getAttribute("data-state")));
      expect(states).toEqual(["preview", "waiting", "confirmed", "execute"]);
      await expect(frame.locator("[data-state]")).toHaveText(
        locale === "pt-BR" ? ["preview", "aguardando humano", "confirmado", "execução"] : ["preview", "waiting for human", "confirmed", "execute"],
      );
      await expect(frame.locator("[data-human]")).toHaveCount(1);
      await expect(frame.locator("[data-human-label]")).toHaveText(/humano|human/);
      await expect(page.locator(".clawdex-diagram figcaption")).toContainText(/confirmação humana|human confirmation/);
    }
  });

  test("ClawDex: sem autoaprovação; o humano fica fora da pista do agente e só ele chega ao portão", async ({ page }) => {
    await page.goto("/");
    const edges = await page.locator(`${H} [data-edge]`).evaluateAll((els) => els.map((el) => `${el.getAttribute("data-from")}>${el.getAttribute("data-to")}`));
    // Into the gate: the mutation lane (preview) and the human line. The agent never has an edge to the gate.
    expect(edges.filter((e) => e.endsWith(">gate")).sort()).toEqual(["human>gate", "preview>gate"]);
    expect(edges.filter((e) => e.startsWith("agent>") && e !== "agent>split" && e !== "agent>linear")).toEqual([]);
    expect(edges.filter((e) => e.includes("human")).sort()).toEqual(["human>gate"]);
    // The human node is not on the agent row.
    const { human, agent } = await page.locator(H).evaluate((frame) => ({
      human: Number(frame.querySelector("[data-human] circle")!.getAttribute("cy")),
      agent: Number(frame.querySelector(".clawdex-diagram__agent")!.getAttribute("cy")),
    }));
    expect(human).toBeGreaterThan(agent + 20);
  });

  test("ClawDex: o portão só abre depois que a confirmação humana chega (--p fixado)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.locator("#projetos .clawdex-diagram").scrollIntoViewIfNeeded();
    // The inline figure (drawn in mid/static; the stage draws its own copy in the story tier): an inline --p on the
    // canvas pins the state, so each assertion reads a settled value, independent of timing.
    for (const p of [0.3, 0.45, 0.55, 0.64]) {
      await setP(page, "#projetos .clawdex-diagram", p);
      expect(await gateOpen(page), `portão em --p=${p}`).toBe(0);
    }
    // Scan the whole range: whenever the gate has started to open, the human line has already arrived.
    for (let p = 0.5; p <= 0.8001; p += 0.01) {
      await setP(page, "#projetos .clawdex-diagram", p);
      if ((await gateOpen(page)) > 0) expect(await humanLine(page), `linha humana em --p=${p.toFixed(2)}`).toBeGreaterThan(0.999);
    }
    await setP(page, "#projetos .clawdex-diagram", 0.65);
    expect(await humanLine(page)).toBeGreaterThan(0.999);
    await setP(page, "#projetos .clawdex-diagram", 0.72);
    expect(await gateOpen(page)).toBeGreaterThan(10);
  });

  test("DevBox: comandos reais e fronteira de produção, sem cruzamento", async ({ page, context }) => {
    // The inline figure is drawn in every tier but story (where the stage draws it): measure it in the static tier.
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const locale of LOCALES) {
      await setLocale(context, locale);
      await page.goto("/");
      const frame = page.locator('#projetos .devbox-diagram [data-orientation="horizontal"]');
      await expect(frame.locator(".diagram-labels li").evaluateAll((els) => els.map((el) => el.textContent))).resolves.toEqual([
        "inspect", "plan", "init", "up", "doctor", "fidelity", "down", "reset", locale === "pt-BR" ? "produção" : "production",
      ]);
    }
    for (const orientation of ["horizontal", "vertical"] as const) {
      await page.setViewportSize({ width: orientation === "horizontal" ? 1440 : 390, height: 900 });
      const cross = await page.locator(`#projetos .devbox-diagram [data-orientation="${orientation}"]`).evaluate((frame, o) => {
        const rail = (frame.querySelector(".devbox-diagram__rail") as SVGPathElement).getBBox();
        const boundary = (frame.querySelector("[data-boundary]") as SVGPathElement).getBBox();
        return o === "horizontal" ? boundary.x - (rail.x + rail.width) : boundary.y - (rail.y + rail.height);
      }, orientation);
      expect(cross, `${orientation}: o trilho termina antes da fronteira`).toBeGreaterThan(20);
    }
  });

  test("respiro físico ≥ 1 viewport entre os diagramas DevBox e ClawDex", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const gap = await page.evaluate(() => {
      const a = document.querySelector(".devbox-diagram")!.getBoundingClientRect();
      const b = document.querySelector(".clawdex-diagram")!.getBoundingClientRect();
      return b.top - a.bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(900);
  });

  test("labs: lista com links externos e alvo ≥ 44px", async ({ page }) => {
    await page.goto("/");
    const rows = page.locator(".labs-list__row");
    await expect(rows).toHaveCount(4);
    for (const row of await rows.all()) {
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(row).toHaveAttribute("rel", /noopener/);
    }
  });
});

// Overlay labels of every diagram: inside their figure, never overlapping, in the orientation that is visible.
for (const locale of LOCALES) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`diagramas: rótulos dentro da figura e sem sobreposição @ ${width}px (${locale})`, async ({ page, context }) => {
      await setLocale(context, locale);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        // Labels must keep a visible gap: two words that merely touch read as one ("LEITURALIVRE").
        const GAP = 3;
        const hit = (a: DOMRect, b: DOMRect) => a.left < b.right + GAP && b.left < a.right + GAP && a.top < b.bottom + GAP && b.top < a.bottom + GAP;
        for (const figure of document.querySelectorAll<HTMLElement>(".atlas-diagram, .devbox-diagram, .clawdex-diagram")) {
          const frame = [...figure.querySelectorAll<HTMLElement>("[data-orientation]")].find((el) => getComputedStyle(el).display !== "none")!;
          const box = frame.getBoundingClientRect();
          const name = figure.className.split(" ").find((c) => c.endsWith("-diagram"));
          const labels = [...frame.querySelectorAll<HTMLElement>(".diagram-labels li")].map((el) => ({ el, rect: el.getBoundingClientRect() }));
          for (const { el, rect } of labels) {
            if (rect.left < box.left - 1 || rect.right > box.right + 1 || rect.top < box.top - 1 || rect.bottom > box.bottom + 1) {
              out.push(`${name}: "${el.textContent}" sai da figura`);
            }
          }
          for (let i = 0; i < labels.length; i += 1) {
            for (let j = i + 1; j < labels.length; j += 1) {
              if (hit(labels[i].rect, labels[j].rect)) out.push(`${name}: "${labels[i].el.textContent}" sobrepõe "${labels[j].el.textContent}"`);
            }
          }
        }
        return out;
      });
      expect(problems).toEqual([]);
    });
  }
}

test("DevBox e ClawDex: estado final completo (reduced) e sem JS", async ({ browser }) => {
  for (const options of [{ reducedMotion: "reduce" as const }, { javaScriptEnabled: false }]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    const page = await context.newPage();
    await page.goto("http://localhost:3100/");
    const partial = await page.locator(".devbox-diagram [data-orientation], .clawdex-diagram [data-orientation]").evaluateAll((frames) =>
      frames.flatMap((frame) => [
        ...[...frame.querySelectorAll("[data-node]")].filter((el) => Number(getComputedStyle(el).opacity) < 0.999),
        ...[...frame.querySelectorAll("[data-edge]")].filter((el) => Math.abs(parseFloat(getComputedStyle(el).strokeDashoffset)) > 0.001),
        ...[...frame.querySelectorAll(".diagram-labels li")].filter((el) => Number(getComputedStyle(el).opacity) < 0.999),
      ].map((el) => el.getAttribute("data-from") ?? el.textContent ?? el.tagName)),
    );
    expect(partial).toEqual([]);
    await context.close();
  }
});
