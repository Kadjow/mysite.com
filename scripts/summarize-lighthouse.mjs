import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const [, , rawDir, out] = process.argv;
const files = (await readdir(rawDir)).filter((f) => f.endsWith(".json"));
const runs = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(rawDir, f), "utf8"))));
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const pick = (id) => median(runs.map((r) => r.audits[id].numericValue));
const summary = {
  runs: runs.length,
  environment: {
    lighthouseVersion: runs[0].lighthouseVersion,
    hostUserAgent: runs[0].environment.hostUserAgent,
    benchmarkIndex: median(runs.map((r) => r.environment.benchmarkIndex)),
    formFactor: runs[0].configSettings.formFactor,
    throttlingMethod: runs[0].configSettings.throttlingMethod,
  },
  performanceScore: median(runs.map((r) => r.categories.performance.score)),
  accessibilityScore: median(runs.map((r) => r.categories.accessibility.score)),
  lcpMs: pick("largest-contentful-paint"),
  cls: pick("cumulative-layout-shift"),
  tbtMs: pick("total-blocking-time"),
  mainThreadMs: pick("mainthread-work-breakdown"),
  bootupMs: pick("bootup-time"),
};
await writeFile(out, `${JSON.stringify(summary, null, 2)}\n`);
console.log(summary);
