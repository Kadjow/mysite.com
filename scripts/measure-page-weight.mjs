import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";

const [, , url = "http://localhost:3100", out = "docs/superpowers/baselines/e0/page-weight.json"] = process.argv;
const VIEWPORTS = { mobile: { width: 390, height: 844 }, desktop: { width: 1440, height: 900 } };

const browser = await chromium.launch();
const results = { buildId: (await readFile(".next/BUILD_ID", "utf8")).trim(), chromium: browser.version() };
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: "networkidle" });
  results[name] = await page.evaluate(() => {
    const entries = performance.getEntriesByType("resource");
    const sum = (test) => entries.filter((e) => test(e.name)).reduce((total, e) => total + e.encodedBodySize, 0);
    return {
      jsBytes: sum((n) => /\.js(\?|$)/.test(n)),
      cssBytes: sum((n) => /\.css(\?|$)/.test(n)),
      fontBytes: sum((n) => /\.(woff2?|ttf)(\?|$)/.test(n)),
      imageBytes: sum((n) => n.includes("/_next/image") || /\.(avif|webp|png|jpe?g|svg)(\?|$)/.test(n)),
      domNodes: document.getElementsByTagName("*").length,
    };
  });
  await page.close();
}
await browser.close();
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results, null, 2));
