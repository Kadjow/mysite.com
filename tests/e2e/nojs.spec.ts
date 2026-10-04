import { expect, test } from "@playwright/test";
import { effectivelyHiddenText } from "./fixtures";

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("@smoke todo texto essencial fica visível", async ({ page }) => {
    test.fail(true, "EXPECTED-FAIL[E0→E1a]: Reveal com framer renderiza opacity:0 no SSR");
    await page.goto("/");
    expect(await effectivelyHiddenText(page)).toEqual([]);
  });
});

test("@smoke bundle bloqueado não esconde conteúdo", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1a]: Reveal com framer depende de hidratação");
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("@smoke reduced motion não esconde conteúdo", async ({ page }) => {
  test.fail(true, "EXPECTED-FAIL[E0→E1a]: Reveal SSR emite opacity:0; com reduce o cliente renderiza <div> sem style e a hidratação não corrige — página inteira invisível");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(await effectivelyHiddenText(page)).toEqual([]);
});
