import type { BrowserContext, Page } from "@playwright/test";

export const BASE_URL = "http://localhost:3100";
export const LOCALES = ["pt-BR", "en-US"] as const;
export type TestLocale = (typeof LOCALES)[number];
export const WIDTHS = [320, 390, 400, 420, 768, 1024, 1440] as const;

export async function setLocale(context: BrowserContext, locale: TestLocale) {
  await context.addCookies([{ name: "portfolio-locale", value: locale, url: BASE_URL }]);
}

/** Collects uncaught exceptions and console errors for the lifetime of the page. */
export function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** Text-bearing elements inside <main> whose effective opacity (product of ancestors) is ~0. */
export async function effectivelyHiddenText(page: Page) {
  return page.evaluate(() => {
    const hidden: string[] = [];
    const main = document.querySelector("main");
    if (!main) return ["<main> not found"];
    for (const el of main.querySelectorAll<HTMLElement>("h1, h2, h3, p, li, a, dd, dt, td, th")) {
      if (!el.textContent?.trim()) continue;
      // Decorative layers (the story stage) carry no content: their text is aria-hidden by design.
      if (el.closest('[aria-hidden="true"]')) continue;
      // Story tier: once the Hero has decomposed (dormant, controls inert) its fade is deliberate and reversible.
      if (el.closest("[data-stage]")?.hasAttribute("data-dormant")) continue;
      const style = getComputedStyle(el);
      // Not rendered at all (display: none here or on an ancestor): nothing to see, nothing hidden by a fade.
      if (el.getClientRects().length === 0 || style.visibility === "hidden") continue;
      let opacity = 1;
      for (let node: HTMLElement | null = el; node; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      if (opacity < 0.05) hidden.push(`${el.tagName.toLowerCase()}: ${el.textContent.trim().slice(0, 60)}`);
    }
    return hidden;
  });
}

/**
 * Elements whose real bounds leave the viewport horizontally and are not intentional bleed.
 * Ignored: elements inside [data-bleed], and elements clipped by an ancestor that is itself inside
 * the viewport (overflow-x hidden|clip). The page root wrapper (direct child of <body>) is NOT
 * accepted as a clipping ancestor: a clip there would mask bugs.
 */
export async function findOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const found: string[] = [];
    const clippedByAncestor = (el: Element) => {
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        if (a.parentElement === document.body) return false;
        const ox = getComputedStyle(a).overflowX;
        if (ox === "hidden" || ox === "clip") {
          const r = a.getBoundingClientRect();
          if (r.left >= -1 && r.right <= vw + 1) return true;
        }
      }
      return false;
    };
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      if (el.closest("[data-bleed]")) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || style.position === "fixed") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if ((r.left < -1 || r.right > vw + 1) && !clippedByAncestor(el)) {
        const cls = [...el.classList].slice(0, 3).join(".");
        found.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""} [${Math.round(r.left)}..${Math.round(r.right)} / ${vw}]`);
      }
    }
    return { scrollOverflow: document.documentElement.scrollWidth > vw, elements: found };
  });
}

export async function headerBottom(page: Page) {
  return page.evaluate(() => document.querySelector("header")?.getBoundingClientRect().bottom ?? 0);
}

/**
 * Running animations/transitions that belong to OUR motion system (scoped by selector).
 * Tests assert this contract instead of a global document.getAnimations(), which would also
 * see browser- or library-owned animations.
 */
export const SYSTEM_SCOPE = "[data-stage], [data-reveal], .diagram, .career-map, .proof-rail, .cycle-arc, .nav-indicator";
export async function runningSystemAnimations(page: Page, scope: string = SYSTEM_SCOPE) {
  return page.evaluate((selector) =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === "running")
      .map((animation) => (animation.effect as KeyframeEffect | null)?.target ?? null)
      .filter((target): target is Element => !!target && !!target.closest(selector))
      .map((target) => `${target.tagName.toLowerCase()}${target.getAttribute("data-layer") ? `[${target.getAttribute("data-layer")}]` : ""}`),
  scope);
}
