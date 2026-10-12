import { expect, test, type Page } from "@playwright/test";

// Fase 2.5 · S1 — story infrastructure (blueprint §3–§4.1, §13).

const STORY = { width: 1440, height: 900 };

async function frames(page: Page, count = 2) {
  await page.evaluate((n) => new Promise<void>((resolve) => {
    const step = (left: number) => (left ? requestAnimationFrame(() => step(left - 1)) : resolve());
    step(n);
  }), count);
}

/** Waits until scrollY stops changing (smooth anchor scrolling, keyboard paging). */
async function settle(page: Page) {
  let last = -1;
  for (let i = 0; i < 60; i++) {
    const y = await page.evaluate(() => window.scrollY);
    if (y === last) break;
    last = y;
    await page.waitForTimeout(80);
  }
  await frames(page, 3);
}

const tier = (page: Page) => page.evaluate(() => document.documentElement.getAttribute("data-tier"));

/**
 * Progress the driver wrote vs. progress recomputed from the live layout: they must agree at any position.
 * Layout position (offset chain), not the painted one: a reveal translate in flight is not a layout change.
 */
async function progressDrift(page: Page) {
  return page.evaluate(() => {
    const stage = document.querySelector<HTMLElement>(".story-stage")!;
    const header = document.querySelector("header")!.offsetHeight;
    const vh = window.innerHeight;
    const layoutTop = (el: HTMLElement) => {
      let top = 0;
      for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
      return top;
    };
    return [...document.querySelectorAll<HTMLElement>("[data-seg]")].map((el) => {
      const height = Math.max(1, el.offsetHeight);
      const line = header + (vh - header) * Number(el.dataset.segLine ?? 0.5);
      const expected = Math.min(1, Math.max(0, (window.scrollY + line - layoutTop(el)) / height));
      const written = Number(stage.style.getPropertyValue(`--sp-${el.dataset.seg}`));
      return { seg: el.dataset.seg, expected, written, driftPx: Math.abs(expected - written) * height };
    });
  });
}

async function expectInSync(page: Page) {
  const rows = await progressDrift(page);
  expect(rows.length).toBeGreaterThanOrEqual(5);
  for (const row of rows) expect(row.driftPx, JSON.stringify(row)).toBeLessThan(1);
}

async function stageTop(page: Page) {
  return page.evaluate(() => document.querySelector(".story-stage")!.getBoundingClientRect().top);
}

test.describe("modos", () => {
  for (const [size, expected] of [
    [{ width: 1920, height: 1080 }, "story"],
    [{ width: 1440, height: 900 }, "story"],
    [{ width: 1200, height: 800 }, "story"],
    [{ width: 1199, height: 900 }, "mid"],
    [{ width: 1440, height: 599 }, "mid"],
    [{ width: 768, height: 1024 }, "mid"],
    [{ width: 767, height: 1024 }, "static"],
    [{ width: 390, height: 844 }, "static"],
  ] as const) {
    test(`${size.width}×${size.height} ⇒ ${expected}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      expect(await tier(page)).toBe(expected);
      const position = await page.evaluate(() => getComputedStyle(document.querySelector(".story-stage")!).position);
      expect(position).toBe(expected === "story" ? "sticky" : "static");
    });
  }

  test("reduced motion no desktop ⇒ static, sem palco sticky nem vars", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(STORY);
    await page.goto("/");
    expect(await tier(page)).toBe("static");
    await page.mouse.wheel(0, 1500);
    await settle(page);
    const style = await page.evaluate(() => document.querySelector(".story-stage")!.getAttribute("style"));
    expect(style ?? "").not.toContain("--sp-");
  });

  test("sem JS: nenhum tier, palco em fluxo normal, instrumento visível", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: STORY });
    const page = await context.newPage();
    await page.goto("/");
    expect(await tier(page)).toBeNull();
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".story-stage")!).position)).toBe("static");
    await expect(page.locator(".hero-instrument img")).toBeVisible();
    await context.close();
  });

  test("resize 1440 → 900 → 1440: sai e volta ao story sem progresso antigo", async ({ page }) => {
    await page.setViewportSize(STORY);
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 2400));
    await settle(page);
    await expectInSync(page);

    await page.setViewportSize({ width: 900, height: 900 });
    await settle(page);
    expect(await tier(page)).toBe("mid");
    expect(await page.evaluate(() => document.querySelector(".story-stage")!.getAttribute("style") ?? "")).not.toContain("--sp-");
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".story-stage")!).position)).toBe("static");

    await page.setViewportSize(STORY);
    await settle(page);
    expect(await tier(page)).toBe("story");
    await expectInSync(page);
  });

  test("1199 ↔ 1200 alterna o tier ao vivo", async ({ page }) => {
    await page.setViewportSize({ width: 1199, height: 900 });
    await page.goto("/");
    expect(await tier(page)).toBe("mid");
    await page.setViewportSize({ width: 1200, height: 900 });
    await expect.poll(() => tier(page)).toBe("story");
    await page.setViewportSize({ width: 1199, height: 900 });
    await expect.poll(() => tier(page)).toBe("mid");
  });

  test("reduced ligado durante a página ⇒ static na hora, vars removidas", async ({ page }) => {
    await page.setViewportSize(STORY);
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 1800));
    await settle(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => tier(page)).toBe("static");
    expect(await page.evaluate(() => document.querySelector(".story-stage")!.getAttribute("style") ?? "")).not.toContain("--sp-");
  });
});

test.describe("pose imersiva (scroll 0)", () => {
  for (const size of [
    { width: 1200, height: 600 },
    { width: 1200, height: 800 },
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1920, height: 1080 },
  ]) {
    test(`${size.width}×${size.height}: pillars e toggle inteiros na tela, fora do texto do Hero`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      const boxes = await page.evaluate(() => {
        const rect = (el: Element) => el.getBoundingClientRect();
        const textRight = rect(document.querySelector("#inicio h1")!).right;
        return [...document.querySelectorAll(".instrument-pillars a, .motion-toggle")].map((el) => {
          const r = rect(el);
          return { label: el.textContent?.trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom, textRight };
        });
      });
      const header = await page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().bottom);
      for (const box of boxes) {
        const label = JSON.stringify(box);
        expect(box.left, label).toBeGreaterThan(box.textRight);
        expect(box.right, label).toBeLessThanOrEqual(size.width - 8);
        expect(box.top, label).toBeGreaterThanOrEqual(header);
        expect(box.bottom, label).toBeLessThanOrEqual(size.height - 8);
      }
    });
  }
});

test.describe("story (1440×900)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(STORY);
  });

  test("palco fica preso sob o header do Hero ao fim do track e desgruda depois", async ({ page }) => {
    await page.goto("/");
    const header = await page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().bottom);
    const trackEnd = await page.evaluate(() => {
      const track = document.querySelector(".story-track")!.getBoundingClientRect();
      return track.bottom + window.scrollY;
    });
    for (const y of [0, 900, 3000, trackEnd - 1800]) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await settle(page);
      expect(Math.abs((await stageTop(page)) - header), `scrollY ${y}`).toBeLessThan(2);
    }
    await page.evaluate((v) => window.scrollTo(0, v), trackEnd);
    await settle(page);
    expect(await stageTop(page)).toBeLessThan(header - 100);
  });

  test("progresso por trecho: 0 no topo, monotônico, em sincronia com o layout", async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto("/");
    await frames(page);
    for (const row of await progressDrift(page)) expect(row.written, row.seg).toBe(0);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let previous: number[] = [];
    for (let y = 0; y < total; y += 700) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await settle(page);
      await expectInSync(page);
      const now = (await progressDrift(page)).map((row) => row.written);
      now.forEach((value, i) => expect(value).toBeGreaterThanOrEqual(previous[i] ?? 0));
      previous = now;
    }
  });

  test("determinismo: mesmo estado chegando por cima, por baixo e por reload", async ({ page }) => {
    await page.goto("/");
    const target = 3300;
    const read = () => page.evaluate(() => document.querySelector(".story-stage")!.getAttribute("style"));

    await page.evaluate((v) => window.scrollTo(0, v), target);
    await settle(page);
    const fromAbove = await read();

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await settle(page);
    await page.evaluate((v) => window.scrollTo(0, v), target);
    await settle(page);
    expect(await read()).toBe(fromAbove);

    await page.reload();
    await settle(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(target);
    expect(await read()).toBe(fromAbove);
    expect(await page.evaluate(() => document.documentElement.hasAttribute("data-story-pending"))).toBe(false);
  });

  test("teclado: Page Down / Page Up / End / Home chegam a estados coerentes", async ({ page }) => {
    await page.goto("/");
    await page.locator("main").focus();
    for (const key of ["PageDown", "PageDown", "PageDown", "Space", "PageDown", "PageUp", "End", "Home"]) {
      await page.keyboard.press(key);
      await settle(page);
      await expectInSync(page);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("scroll nativo: roda e scrollbar movem a página pela distância pedida", async ({ page }) => {
    await page.goto("/");
    await page.mouse.move(700, 500);
    await page.mouse.wheel(0, 600);
    await settle(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(600);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
    // Dragging the scrollbar is a plain scroll position change: same contract as any jump.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.4));
    await settle(page);
    await expectInSync(page);
  });

  test("rolagem rápida (rajada de wheel) não deixa progresso preso", async ({ page }) => {
    // Each mouse.wheel waits for Chromium's smooth-scroll animation (~0.25 s): 80 ticks need more than 30 s.
    test.setTimeout(90_000);
    await page.goto("/");
    await page.mouse.move(700, 500);
    for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 260);
    await settle(page);
    await expectInSync(page);
    for (let i = 0; i < 40; i++) await page.mouse.wheel(0, -310);
    await settle(page);
    await expectInSync(page);
  });

  for (const hash of ["#experiencia", "#atlas", "#capacidades", "#capacidades-product", "#devbox", "#clawdex"]) {
    test(`deep link ${hash}: alvo visível abaixo do header e palco coerente`, async ({ page }) => {
      await page.goto(`/${hash}`);
      await settle(page);
      const top = await page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top, hash.slice(1));
      const header = await page.evaluate(() => document.querySelector("header")!.getBoundingClientRect().bottom);
      expect(top).toBeGreaterThanOrEqual(header - 1);
      expect(top).toBeLessThan(900);
      await expectInSync(page);
      expect(await page.evaluate(() => document.documentElement.hasAttribute("data-story-pending"))).toBe(false);
      expect(await page.evaluate(() => getComputedStyle(document.querySelector(".story-stage")!).opacity)).toBe("1");
    });
  }

  test("Hero decomposto: pillars e toggle saem da ordem de foco e o ambient adormece", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".instrument-pillars")).not.toHaveAttribute("inert");
    await page.evaluate(() => window.scrollTo(0, document.getElementById("experiencia")!.offsetTop));
    await settle(page);
    await expect(page.locator(".instrument-pillars")).toHaveAttribute("inert", "");
    await expect(page.locator(".motion-toggle")).toHaveAttribute("inert", "");
    await expect(page.locator("[data-stage]")).toHaveAttribute("data-dormant", "");
    await page.evaluate(() => window.scrollTo(0, 0));
    await settle(page);
    await expect(page.locator(".instrument-pillars")).not.toHaveAttribute("inert");
    await expect(page.locator("[data-stage]")).not.toHaveAttribute("data-dormant");
  });

  test("Tab percorre o track com todo foco visível, opaco e fora do header", async ({ page }) => {
    // Every stop settles a smooth scroll; S3 adds the capability links ("Onde aparece") to the track.
    test.setTimeout(120_000);
    await page.goto("/");
    const trackEnd = await page.evaluate(() => document.querySelector(".story-track")!.getBoundingClientRect().bottom + window.scrollY);
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press("Tab");
      await settle(page);
      const focus = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        // The skip link is a positioned overlay by design (it shows over the header while focused).
        if (!el || el === document.body || el.classList.contains("skip-link")) return null;
        const r = el.getBoundingClientRect();
        let opacity = 1;
        for (let n: HTMLElement | null = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
        const header = document.querySelector("header")!;
        return {
          label: `${el.tagName} ${el.textContent?.trim().slice(0, 40)}`,
          inHeader: header.contains(el),
          top: r.top,
          bottom: r.bottom,
          headerBottom: header.getBoundingClientRect().bottom,
          vh: window.innerHeight,
          opacity,
          docY: r.top + window.scrollY,
        };
      });
      if (!focus) continue;
      if (focus.docY > trackEnd) break;
      expect(focus.opacity, focus.label).toBeGreaterThan(0.5);
      if (focus.inHeader) continue;
      expect(focus.top, focus.label).toBeGreaterThanOrEqual(focus.headerBottom - 1);
      expect(focus.bottom, focus.label).toBeLessThanOrEqual(focus.vh + 1);
    }
  });

  test("@smoke story sem erros de runtime ao rolar a página inteira", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/");
    await page.mouse.move(700, 500);
    for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 500);
    await settle(page);
    expect(errors).toEqual([]);
  });
});

// ---------- S2 · Hero → Provas → Carreira → Atlas ----------

/** Scrolls so that segment `seg` sits at progress `p` (same arithmetic as the driver). */
async function scrollToSeg(page: Page, seg: string, p: number) {
  await page.evaluate(
    ([seg, p]) => {
      const el = document.querySelector<HTMLElement>(`[data-seg="${seg}"]`)!;
      let top = 0;
      for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
      const header = document.querySelector("header")!.offsetHeight;
      const line = header + (window.innerHeight - header) * Number(el.dataset.segLine ?? 0.5);
      window.scrollTo({ top: top + Number(p) * el.offsetHeight - line, behavior: "instant" });
    },
    [seg, p] as const,
  );
  await settle(page);
}

const center = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });

const numberStyle = (page: Page, selector: string, property: string) =>
  page.locator(selector).first().evaluate((el, prop) => Number(getComputedStyle(el).getPropertyValue(prop)), property);

test.describe("S2 · camadas do palco", () => {
  for (const size of [{ width: 1024, height: 768 }, { width: 390, height: 844 }]) {
    test(`${size.width}px não carrega as camadas do palco`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await expect(page.locator(".story-layers")).toHaveCount(0);
      await expect(page.locator(".career-map")).toBeVisible();
    });
  }

  test.describe("story 1440×900", () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(STORY);
      await page.goto("/");
      await expect(page.locator(".story-layers")).toHaveCount(1);
    });

    test("texto: mapa e figura do Atlas saem da tela, a legenda factual continua na árvore", async ({ page }) => {
      await expect(page.locator(".career-map")).toBeHidden();
      await expect(page.locator(".atlas-case .diagram-canvas")).toBeHidden();
      await expect(page.locator(".atlas-case figcaption")).toHaveText(/3 clientes|3 clients/);
      await expect(page.locator(".story-layers")).toHaveAttribute("aria-hidden", "true");
    });

    test("T1: cada nó nasce exatamente sobre o nó do pilar do Hero", async ({ page }) => {
      await scrollToSeg(page, "hero", 0.452);
      for (const pillar of ["web", "mobile", "product", "ai"]) {
        const story = await center(page, `.story-node[data-node="${pillar}"] .story-node__dot`);
        const hero = await center(page, `.instrument-body [data-node="${pillar}"] [data-dot]`);
        expect(Math.hypot(story.x - hero.x, story.y - hero.y), pillar).toBeLessThan(1.5);
      }
    });

    test("provas: a prova lida acende o nó de origem, e só ele", async ({ page }) => {
      const origin = ["mobile", "product", "web", "ai"];
      for (let i = 0; i < 4; i++) {
        await scrollToSeg(page, `proof-${i}`, 0.5);
        for (const [j, pillar] of origin.entries()) {
          const lit = await numberStyle(page, `.story-node[data-node="${pillar}"] .story-node__halo`, "opacity");
          if (i === j) expect(lit, pillar).toBeGreaterThan(0.95);
          else expect(lit, pillar).toBeLessThan(0.05);
        }
      }
    });

    test("T2: as provas pousam nas barras da própria fonte", async ({ page }) => {
      await scrollToSeg(page, "career-head", 1);
      const bar = (id: string) =>
        page.locator(`.story-bar[data-bar="${id}"]`).evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, y: r.top + r.height / 2 };
        });
      const atlas = await bar("atlas");
      const uniguacu = await bar("uniguacu");
      const near = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
      expect(near(await center(page, '.story-node[data-node="mobile"] .story-node__dot'), { x: atlas.left, y: atlas.y })).toBeLessThan(2);
      expect(near(await center(page, '.story-node[data-node="product"] .story-node__dot'), { x: atlas.right, y: atlas.y })).toBeLessThan(2);
      expect(near(await center(page, '.story-node[data-node="web"] .story-node__dot'), { x: uniguacu.left, y: uniguacu.y })).toBeLessThan(2);
    });

    test("carreira: o passo lido destaca a própria barra", async ({ page }) => {
      const ids = ["gocoffee", "marcondes", "atlas", "slingui", "uniguacu"];
      for (const id of ids) {
        await scrollToSeg(page, id, 0.5);
        // fill-opacity = 0.55 + 0.45 · highlight (story.css)
        expect(await numberStyle(page, `.story-bar[data-bar="${id}"]`, "fill-opacity"), id).toBeGreaterThan(0.97);
        for (const other of ids.filter((o) => o !== id)) {
          expect(await numberStyle(page, `.story-bar[data-bar="${other}"]`, "fill-opacity"), `${id} → ${other}`).toBeLessThan(0.58);
        }
      }
    });

    test("cenas: camada fora da própria janela sai da renderização (ida e volta)", async ({ page }) => {
      const rendered = (selector: string) => page.locator(selector).first().evaluate((el) => el.getClientRects().length > 0);
      const expectScene = async (where: string, scene: Record<string, boolean>) => {
        for (const [selector, on] of Object.entries(scene)) expect(await rendered(selector), `${where} · ${selector}`).toBe(on);
      };
      const stops: Array<[string, number, Record<string, boolean>]> = [
        ["hero", 0.3, { ".story-layers": false }],
        ["hero", 0.6, { ".story-node__dot": true, ".story-node-labels li": true, ".story-bar": false, ".story-atlas": false }],
        ["career-head", 1, { ".story-bar": true, ".story-years li": true, ".story-node-labels li": false, ".story-atlas": false }],
        ["atlas-case", 0.5, { ".story-atlas": true, ".story-bar": true, ".story-years li": false, ".story-bar-labels li": false, ".story-matrix__dot": false }],
        ["cap-web", 0.5, { ".story-matrix__dot": true, ".story-atlas": false, ".story-bar": false, ".story-devbox": false }],
        ["devbox-status", 0.5, { ".story-devbox": true, ".story-matrix__dot": false, '.story-node[data-node="web"]': false, '.story-matrix-cols li[data-col="devbox"]': true }],
        ["clawdex-built", 0.5, { ".story-clawdex": true, ".story-devbox": false, ".story-matrix-cols li": false }],
        ["labs", 0.4, { ".story-clawdex": true }],
        ["labs", 0.9, { ".story-layers": false }],
      ];
      for (const order of [stops, [...stops].reverse()]) {
        for (const [seg, p, scene] of order) {
          await scrollToSeg(page, seg, p);
          await expectScene(`${seg} ${p}`, scene);
        }
      }
    });

    test("continuidade: do Hero ao fim do ClawDex o palco nunca esvazia (no respiro fica o ponto)", async ({ page }) => {
      test.setTimeout(180_000);
      const [end, respiro] = await page.evaluate(() => {
        const box = (seg: string) => document.querySelector<HTMLElement>(`[data-seg="${seg}"]`)!.getBoundingClientRect();
        const mid = window.scrollY - window.innerHeight / 2;
        return [box("clawdex-execute").bottom + mid, [box("interlude").top + mid, box("clawdex-problem").top + mid]] as const;
      });
      for (let y = 0; y <= end; y += 150) {
        await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
        await frames(page, 2);
        const ink = await page.evaluate(() => {
          const visible = (el: Element) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return false;
            let opacity = 1;
            for (let n: Element | null = el; n && n !== document.body; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
            return opacity > 0.15;
          };
          const selector = [
            ".story-canvas [data-dot], .story-canvas [data-phase], .story-canvas .instrument-photo, .story-node__dot, .story-bar",
            ".story-atlas [data-node], .story-matrix__dot, .story-devbox :is([data-node], [data-edge]), .story-clawdex :is([data-node], [data-edge])",
          ].join(", ");
          return [...document.querySelectorAll(selector)].filter(visible).length;
        });
        const quiet = y > respiro[0] && y < respiro[1];
        expect(ink, `scrollY ${y}`).toBeGreaterThanOrEqual(quiet ? 1 : 3);
      }
    });
  });

  for (const locale of ["pt-BR", "en-US"] as const) {
    for (const size of [{ width: 1200, height: 800 }, { width: 1920, height: 1080 }]) {
      test(`Atlas no palco: rótulos sem sobreposição @ ${size.width} (${locale})`, async ({ page, context }) => {
        await context.addCookies([{ name: "portfolio-locale", value: locale, url: "http://localhost:3100" }]);
        await page.setViewportSize(size);
        await page.goto("/");
        await expect(page.locator(".story-layers")).toHaveCount(1);
        await scrollToSeg(page, "atlas-case", 1);
        const problems = await page.evaluate(() => {
          const labels = [...document.querySelectorAll<HTMLElement>(".story-atlas .diagram-labels li")].map((el) => ({ el, r: el.getBoundingClientRect() }));
          const out: string[] = [];
          const GAP = 3;
          for (let i = 0; i < labels.length; i++) {
            if (labels[i].r.right > window.innerWidth) out.push(`${labels[i].el.textContent} sai da tela`);
            for (let j = i + 1; j < labels.length; j++) {
              const [a, b] = [labels[i].r, labels[j].r];
              if (a.left < b.right + GAP && b.left < a.right + GAP && a.top < b.bottom + GAP && b.top < a.bottom + GAP) {
                out.push(`"${labels[i].el.textContent}" × "${labels[j].el.textContent}"`);
              }
            }
          }
          return out;
        });
        expect(problems).toEqual([]);
      });
    }
  }
});

const H_STAGE = ".story-clawdex [data-orientation]";

/** How far the stage gate bars have moved apart (px in user space); 0 = closed. */
const stageGateOpen = (page: Page) =>
  page.locator(`${H_STAGE} [data-gate-bar="a"]`).evaluate((el) => {
    const t = getComputedStyle(el).translate;
    const numbers = (t.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    return t === "none" ? 0 : numbers.reduce((sum, n) => sum + Math.abs(n), 0);
  });

/** Fraction of the stage human confirmation line that is drawn (1 = it has arrived at the gate). */
const stageHumanLine = (page: Page) =>
  page.locator(`${H_STAGE} [data-human-line]`).evaluate((el) => {
    const match = /-?\d*\.?\d+(?:e-?\d+)?/i.exec(getComputedStyle(el).strokeDashoffset);
    return 1 - Math.min(1, Math.max(0, match ? parseFloat(match[0]) : 0));
  });

test.describe("S3 · capacidades → DevBox → respiro → ClawDex", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(STORY);
    await page.goto("/");
    await expect(page.locator(".story-layers")).toHaveCount(1);
  });

  test("T4: os nós de prova pousam nas células da própria fonte (linha × coluna da matriz)", async ({ page }) => {
    await scrollToSeg(page, "cap-web", 0.5);
    const dot = (row: string, col: string) => center(page, `.story-matrix__dot[data-row="${row}"][data-col="${col}"]`);
    const node = (pillar: string) => center(page, `.story-node[data-node="${pillar}"] .story-node__dot`);
    // Same column as another dot of that source, same row as another dot of that capability.
    const cases: Array<[string, [string, string], [string, string]]> = [
      ["mobile", ["architecture", "atlas"], ["mobile", "spark"]],
      ["product", ["architecture", "atlas"], ["product", "slingui"]],
      ["web", ["product", "uniguacu"], ["web", "slingui"]],
      ["ai", ["architecture", "devbox"], ["ai", "clawdex"]],
    ];
    for (const [pillar, column, row] of cases) {
      const n = await node(pillar);
      expect(Math.abs(n.x - (await dot(...column)).x), `${pillar}: coluna`).toBeLessThan(1.5);
      expect(Math.abs(n.y - (await dot(...row)).y), `${pillar}: linha`).toBeLessThan(1.5);
    }
  });

  test("T4: a capacidade lida acende a própria linha, e só ela", async ({ page }) => {
    const rows = ["web", "mobile", "product", "architecture", "ai"];
    for (const row of rows) {
      await scrollToSeg(page, `cap-${row}`, 0.5);
      for (const other of rows) {
        const hl = await page.locator(`.story-matrix-rows li[data-row="${other}"]`).evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--row-hl")));
        if (other === row) expect(hl, row).toBeGreaterThan(0.95);
        else expect(hl, `${row} → ${other}`).toBeLessThan(0.05);
      }
    }
  });

  test("T5: o nó DevBox percorre o trilho e para em up; o trilho termina antes da produção", async ({ page }) => {
    await scrollToSeg(page, "devbox-status", 1);
    const frame = page.locator(".story-devbox [data-orientation]");
    const { rail, boundary, up } = await frame.evaluate((el) => {
      const r = (q: string) => el.querySelector(q)!.getBoundingClientRect();
      const nodes = [...el.querySelectorAll("[data-node]")];
      return { rail: r(".devbox-diagram__rail"), boundary: r("[data-boundary]"), up: nodes[3].getBoundingClientRect() };
    });
    expect(boundary.top - rail.bottom, "o trilho termina antes da fronteira").toBeGreaterThan(20);
    const node = await center(page, '.story-node[data-node="ai"] .story-node__dot');
    expect(Math.hypot(node.x - (up.left + up.width / 2), node.y - (up.top + up.height / 2))).toBeLessThan(2);
    await expect(frame.locator(".diagram-labels li")).toHaveText(["inspect", "plan", "init", "up", "doctor", "fidelity", "down", "reset", /produção|production/]);
  });

  test("ClawDex no palco: mesmas arestas da figura; nenhuma aresta agente → portão; humano fora da pista", async ({ page }) => {
    const edges = (sel: string) => page.locator(`${sel} [data-edge]`).evaluateAll((els) => els.map((el) => `${el.getAttribute("data-from")}>${el.getAttribute("data-to")}`).sort());
    const stage = await edges(H_STAGE);
    expect(stage).toEqual(await edges('#projetos .clawdex-diagram [data-orientation="vertical"]'));
    expect(stage.filter((e) => e.endsWith(">gate")).sort()).toEqual(["human>gate", "preview>gate"]);
    expect(stage.filter((e) => e.includes("human"))).toEqual(["human>gate"]);
    const { human, gate } = await page.locator(H_STAGE).evaluate((frame) => ({
      human: Number(frame.querySelector("[data-human] circle")!.getAttribute("cx")),
      gate: Number(frame.querySelector('[data-gate-bar="a"]')!.getAttribute("x")),
    }));
    expect(Math.abs(human - gate)).toBeGreaterThan(20);
  });

  test("HOLD: durante todo o passo, o scroll segue e o palco segura WAITING FOR HUMAN com o portão fechado", async ({ page }) => {
    let last = -1;
    for (let p = 0.3; p <= 1.0001; p += 0.1) {
      await scrollToSeg(page, "clawdex-hold", p);
      const y = await page.evaluate(() => window.scrollY);
      expect(y, "o scroll continua").toBeGreaterThan(last);
      last = y;
      expect(await stageGateOpen(page), `portão em ${p.toFixed(1)}`).toBe(0);
      expect(await numberStyle(page, `${H_STAGE} [data-human]`, "opacity"), `humano em ${p.toFixed(1)}`).toBeLessThan(0.01);
      expect(await numberStyle(page, `${H_STAGE} [data-state="waiting"]`, "opacity")).toBeGreaterThan(0.99);
      expect(await numberStyle(page, ".story-clawdex", "--hold"), `destaque em ${p.toFixed(1)}`).toBeGreaterThan(0.99);
    }
  });

  test("humano → portão: o portão só abre depois que a confirmação humana chega", async ({ page }) => {
    let opened = false;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      await scrollToSeg(page, "clawdex-human", p);
      if ((await stageGateOpen(page)) > 0) {
        opened = true;
        expect(await stageHumanLine(page), `linha humana em ${p.toFixed(2)}`).toBeGreaterThan(0.999);
      }
    }
    expect(opened).toBe(true);
    await scrollToSeg(page, "clawdex-execute", 1);
    expect(await numberStyle(page, `${H_STAGE} [data-state="execute"]`, "opacity")).toBeGreaterThan(0.99);
  });

  test("T7 Labs: o ClawDex se desmonta ao contrário (sem fade); o portão fecha antes de a linha humana recuar", async ({ page }) => {
    const p = () => numberStyle(page, ".story-clawdex", "--p");
    await scrollToSeg(page, "labs", 0);
    let last = await p();
    expect(last).toBeGreaterThan(0.99);
    for (let v = 0.05; v <= 0.8001; v += 0.05) {
      await scrollToSeg(page, "labs", v);
      const now = await p();
      expect(now, `labs ${v.toFixed(2)}`).toBeLessThanOrEqual(last + 1e-6);
      last = now;
      if ((await stageGateOpen(page)) > 0) expect(await stageHumanLine(page), `linha humana em ${v.toFixed(2)}`).toBeGreaterThan(0.999);
      expect(await numberStyle(page, ".story-layers", "opacity"), "desmontagem, não fade").toBe(1);
    }
    expect(last).toBeLessThan(0.001);
  });

  for (const locale of ["pt-BR", "en-US"] as const) {
    for (const size of [{ width: 1200, height: 800 }, { width: 1920, height: 1080 }]) {
      test(`S3 no palco: rótulos sem sobreposição e dentro da tela @ ${size.width} (${locale})`, async ({ page, context }) => {
        await context.addCookies([{ name: "portfolio-locale", value: locale, url: "http://localhost:3100" }]);
        await page.setViewportSize(size);
        await page.goto("/");
        await expect(page.locator(".story-layers")).toHaveCount(1);
        const scenes: Array<[string, number, string]> = [
          ["cap-ai", 0.5, ".story-matrix-rows li, .story-matrix-cols li"],
          ["devbox-status", 1, ".story-devbox .diagram-labels li, .story-matrix-cols li[data-col='devbox']"],
          ["clawdex-execute", 1, ".story-clawdex .diagram-labels li"],
        ];
        for (const [seg, p, selector] of scenes) {
          await scrollToSeg(page, seg, p);
          const problems = await page.evaluate((sel) => {
            const text = document.querySelector(".story-text")!.getBoundingClientRect();
            const labels = [...document.querySelectorAll<HTMLElement>(sel)].map((el) => ({ el, r: el.getBoundingClientRect() }));
            const out: string[] = [];
            const GAP = 2;
            for (let i = 0; i < labels.length; i++) {
              const a = labels[i].r;
              if (a.right > window.innerWidth || a.bottom > window.innerHeight || a.top < 0) out.push(`${labels[i].el.textContent} sai da tela`);
              if (a.left < text.right) out.push(`${labels[i].el.textContent} invade a coluna de texto`);
              for (let j = i + 1; j < labels.length; j++) {
                const b = labels[j].r;
                if (a.left < b.right + GAP && b.left < a.right + GAP && a.top < b.bottom + GAP && b.top < a.bottom + GAP) {
                  out.push(`"${labels[i].el.textContent}" × "${labels[j].el.textContent}"`);
                }
              }
            }
            return out;
          }, selector);
          expect(problems, seg).toEqual([]);
        }
      });
    }
  }
});
