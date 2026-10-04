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
