import { test } from "@playwright/test";
import { setLocale } from "./fixtures";

const STAGE_DIR = `docs/superpowers/baselines/${process.env.BASELINE_STAGE ?? "e0"}/screens`;

const SHOTS = [
  { locale: "pt-BR", scheme: "light", width: 320 }, { locale: "pt-BR", scheme: "light", width: 390 },
  { locale: "pt-BR", scheme: "light", width: 768 }, { locale: "pt-BR", scheme: "light", width: 1024 },
  { locale: "pt-BR", scheme: "light", width: 1440 }, { locale: "pt-BR", scheme: "dark", width: 390 },
  { locale: "pt-BR", scheme: "dark", width: 1440 }, { locale: "en-US", scheme: "light", width: 1440 },
  { locale: "en-US", scheme: "dark", width: 390 },
] as const;

// Protocol capture (reduced motion, full page). At 47e14c2 these come out blank: that is the
// reduced-motion bug (expected failure owned by E1a), kept as evidence (see baselines/e0/README.md).
for (const shot of SHOTS) {
  test(`@baseline ${shot.locale} ${shot.scheme} ${shot.width}`, async ({ page, context }) => {
    await setLocale(context, shot.locale);
    await page.setViewportSize({ width: shot.width, height: 900 });
    await page.emulateMedia({ colorScheme: shot.scheme, reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({
      path: `${STAGE_DIR}/${shot.locale}-${shot.scheme}-${shot.width}.jpg`,
      fullPage: true, type: "jpeg", quality: 70,
    });
  });
}

// Supplementary visual reference (E0 only): full motion, viewport-only (no fullPage), small set.
// Run: pnpm test:baseline -g "@supplementary" (the script pins 1 worker).
const SUPPLEMENTARY = [
  { scheme: "light", width: 390 }, { scheme: "dark", width: 390 },
  { scheme: "light", width: 1440 }, { scheme: "dark", width: 1440 },
] as const;

for (const shot of SUPPLEMENTARY) {
  test(`@baseline @supplementary pt-BR ${shot.scheme} ${shot.width} no-preference`, async ({ page, context }) => {
    await setLocale(context, "pt-BR");
    await page.setViewportSize({ width: shot.width, height: 900 });
    await page.emulateMedia({ colorScheme: shot.scheme, reducedMotion: "no-preference" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1500); // let above-the-fold entrance animations settle
    await page.screenshot({
      path: `${STAGE_DIR}/no-preference/pt-BR-${shot.scheme}-${shot.width}.jpg`,
      type: "jpeg", quality: 70,
    });
  });
}

// Hero gate (E2+): viewport-only captures of #inicio with the intro finished, plus one ambient cycle on video.
const HERO_DIR = `docs/superpowers/baselines/${process.env.BASELINE_STAGE ?? "e2"}`;
const HERO_SHOTS = [
  { name: "desktop-light", width: 1440, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "desktop-dark", width: 1440, scheme: "dark", locale: "pt-BR", reduced: false },
  { name: "tablet", width: 768, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "mobile-pt", width: 390, scheme: "light", locale: "pt-BR", reduced: false },
  { name: "mobile-en", width: 390, scheme: "dark", locale: "en-US", reduced: false },
  { name: "reduced", width: 1440, scheme: "light", locale: "pt-BR", reduced: true },
] as const;

for (const shot of HERO_SHOTS) {
  test(`@baseline hero ${shot.name}`, async ({ page, context }) => {
    await setLocale(context, shot.locale);
    await page.setViewportSize({ width: shot.width, height: 900 });
    await page.emulateMedia({ colorScheme: shot.scheme, reducedMotion: shot.reduced ? "reduce" : "no-preference" });
    await page.goto("/");
    await page.waitForTimeout(2000); // intro finished; capture only, not an assertion
    // Viewport capture: an element screenshot scrolls the page when #inicio is taller than the viewport,
    // which (correctly) starts the scroll exit and misrepresents the resting Hero.
    await page.screenshot({ path: `${HERO_DIR}/hero/${shot.name}.jpg`, type: "jpeg", quality: 80 });
  });
}

test("@baseline hero video", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: `${HERO_DIR}/video` } });
  const page = await context.newPage();
  await page.goto("/");
  await page.waitForTimeout(14_000); // one full ambient cycle; capture only, not an assertion
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(1500);
  await context.close();
});
