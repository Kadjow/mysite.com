import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";

// Page length (in viewports) and DOM size per viewport/locale; per-section spans for the story budget (blueprint §6).
const [, , url = "http://localhost:3100", out = "docs/superpowers/baselines/s0/layout.json"] = process.argv;
const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 1200, height: 800 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
];
const LOCALES = ["pt-BR", "en-US"];

const browser = await chromium.launch();
const results = { buildId: (await readFile(".next/BUILD_ID", "utf8")).trim(), runs: [] };
for (const locale of LOCALES) {
  for (const viewport of VIEWPORTS) {
    const context = await browser.newContext({ viewport });
    await context.addCookies([{ name: "portfolio-locale", value: locale, url }]);
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const run = await page.evaluate(() => {
      const vh = window.innerHeight;
      const top = (el) => el.getBoundingClientRect().top + window.scrollY;
      const sections = [...document.querySelectorAll("main section")]
        .filter((s) => !s.parentElement?.closest("main section"))
        .map((s, i, all) => {
          const start = top(s);
          const end = i + 1 < all.length ? top(all[i + 1]) : top(document.querySelector("footer") ?? s) ;
          return { id: s.id || `(${s.querySelector("ul")?.getAttribute("aria-label") ?? "anon"})`, vh: +((end - start) / vh).toFixed(2) };
        });
      return {
        tier: document.documentElement.getAttribute("data-tier"),
        pageVh: +(document.documentElement.scrollHeight / vh).toFixed(2),
        pagePx: document.documentElement.scrollHeight,
        domNodes: document.getElementsByTagName("*").length,
        sections,
      };
    });
    results.runs.push({ locale, viewport: `${viewport.width}x${viewport.height}`, ...run });
    console.log(locale, `${viewport.width}x${viewport.height}`, run.tier ?? "no-js", run.pageVh, "vh", run.domNodes, "nodes");
    await context.close();
  }
}
await browser.close();
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(results, null, 2)}\n`);
