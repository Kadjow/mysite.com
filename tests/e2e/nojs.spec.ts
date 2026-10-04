import { expect, test } from "@playwright/test";
import { effectivelyHiddenText } from "./fixtures";

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("@smoke todo texto essencial fica visível", async ({ page }) => {
    await page.goto("/");
    expect(await effectivelyHiddenText(page)).toEqual([]);
  });
});

test("@smoke bundle bloqueado não esconde conteúdo", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await page.goto("/");
  expect(await effectivelyHiddenText(page)).toEqual([]);
});

test("@smoke reduced motion não esconde conteúdo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(await effectivelyHiddenText(page)).toEqual([]);
});
