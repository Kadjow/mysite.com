import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

const [, , baseDir, candDir] = process.argv;
const load = async (dir, file) => JSON.parse(await readFile(join(dir, file), "utf8"));
const exists = (path) => access(path).then(() => true, () => false);
const [baseLh, candLh, baseW, candW] = await Promise.all([
  load(baseDir, "summary.json"), load(candDir, "summary.json"),
  load(baseDir, "page-weight.json"), load(candDir, "page-weight.json"),
]);

// Environment parity: comparisons across different tooling/machines are flagged, not silently trusted.
const chromeMajor = (ua) => ua.match(/Chrome\/(\d+)/)?.[1];
const warnings = [];
if (baseLh.environment.lighthouseVersion !== candLh.environment.lighthouseVersion) warnings.push(`Lighthouse ${baseLh.environment.lighthouseVersion} ≠ ${candLh.environment.lighthouseVersion}`);
if (chromeMajor(baseLh.environment.hostUserAgent) !== chromeMajor(candLh.environment.hostUserAgent)) warnings.push("Chrome major diferente");
if (Math.abs(candLh.environment.benchmarkIndex / baseLh.environment.benchmarkIndex - 1) > 0.2) warnings.push("benchmarkIndex difere > 20% (máquina/carga diferente)");
if (baseW.chromium.split(".")[0] !== candW.chromium.split(".")[0]) warnings.push("Chromium (Playwright) major diferente");

const rows = [];
const verdict = (delta, tolerance, higherIsBetter = false) => {
  const d = higherIsBetter ? -delta : delta;
  return d < -tolerance ? "melhorou" : d > tolerance ? "piorou" : "manteve";
};
const check = (name, base, cand, { tolerance, budget, higherIsBetter = false }) => {
  const delta = cand - base;
  rows.push({ métrica: name, base, candidato: cand, delta: Number(delta.toFixed(3)), veredito: verdict(delta, tolerance, higherIsBetter), orçamento: budget(cand, base) ? "ok" : "VIOLADO" });
};

for (const vp of ["mobile", "desktop"]) {
  check(`JS ${vp} (bytes gz)`, baseW[vp].jsBytes, candW[vp].jsBytes, { tolerance: 512, budget: (c, b) => c <= b + 5120 });
  check(`CSS ${vp} (bytes gz)`, baseW[vp].cssBytes, candW[vp].cssBytes, { tolerance: 256, budget: (c, b) => c <= b + 8192 });
  check(`DOM nodes ${vp}`, baseW[vp].domNodes, candW[vp].domNodes, { tolerance: 50, budget: () => true });
}
if ((await exists(join(baseDir, "static-bundle.json"))) && (await exists(join(candDir, "static-bundle.json")))) {
  const [bs, cs] = await Promise.all([load(baseDir, "static-bundle.json"), load(candDir, "static-bundle.json")]);
  check("Bundle estático JS (gz)", bs.js.gzip, cs.js.gzip, { tolerance: 512, budget: () => true });
  check("Bundle estático CSS (gz)", bs.css.gzip, cs.css.gzip, { tolerance: 256, budget: () => true });
}
check("LCP (ms)", baseLh.lcpMs, candLh.lcpMs, { tolerance: 100, budget: (c) => c <= 2000 });
check("CLS", baseLh.cls, candLh.cls, { tolerance: 0.005, budget: (c) => c <= 0.05 });
check("TBT (ms)", baseLh.tbtMs, candLh.tbtMs, { tolerance: 25, budget: (c, b) => c <= b + 50 });
check("Main thread (ms)", baseLh.mainThreadMs, candLh.mainThreadMs, { tolerance: 100, budget: (c, b) => c <= b * 1.1 });
check("Perf score", baseLh.performanceScore, candLh.performanceScore, { tolerance: 0.01, budget: () => true, higherIsBetter: true });
check("A11y score", baseLh.accessibilityScore, candLh.accessibilityScore, { tolerance: 0.01, budget: (c, b) => c >= b, higherIsBetter: true });

if (warnings.length) console.warn(`⚠ Ambiente divergente: ${warnings.join("; ")}`);
console.table(rows);
if (rows.some((r) => r.orçamento === "VIOLADO")) {
  console.error("Orçamento violado.");
  process.exit(1);
}
