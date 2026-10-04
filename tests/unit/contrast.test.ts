import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// OKLCH → linear sRGB → relative luminance (WCAG). Gamut-clipped.
function oklchToLuminance(l: number, c: number, hDeg: number) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const r = clamp(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_);
  const g = clamp(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_);
  const bl = clamp(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

const css = readFileSync("src/styles/tokens.css", "utf8");
const [lightBlock, darkBlock] = css.split(".dark {");

function token(block: string, name: string): number {
  const alias = block.match(new RegExp(`--${name}:\\s*var\\(--([\\w-]+)\\)`));
  if (alias) return token(block, alias[1]);
  const match = block.match(new RegExp(`--${name}:\\s*oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`));
  assert.ok(match, `token opaco --${name} não encontrado`);
  return oklchToLuminance(Number(match[1]), Number(match[2]), Number(match[3]));
}

const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

function assertRatio(block: string, fg: string, surfaces: string[], min: number) {
  for (const surface of surfaces) {
    const value = ratio(token(block, fg), token(block, surface));
    assert.ok(value >= min, `${fg} vs ${surface} = ${value.toFixed(2)}:1 (mín ${min}:1)`);
  }
}

for (const [theme, block] of [["light", lightBlock], ["dark", darkBlock]] as const) {
  // WCAG 1.4.11 — informative graphics (nodes, bars, active states) ≥ 3:1.
  for (const pillar of ["pillar-web", "pillar-mobile", "pillar-product", "pillar-ai"]) {
    test(`${theme}: ${pillar} ≥ 3:1 contra background e card`, () => {
      assertRatio(block, pillar, ["background", "card"], 3);
    });
  }

  // WCAG 1.4.11 — the focus indicator is an informative graphic too (opaque: alpha would hide the real ratio).
  test(`${theme}: ring de foco ≥ 3:1 contra background e card`, () => {
    assertRatio(block, "ring", ["background", "card"], 3);
  });

  // WCAG 1.4.3 — normal text ≥ 4.5:1.
  test(`${theme}: texto ≥ 4.5:1 nas superfícies`, () => {
    assertRatio(block, "foreground", ["background", "card", "muted", "secondary"], 4.5);
    assertRatio(block, "muted-foreground", ["background", "card", "muted", "secondary"], 4.5);
    assertRatio(block, "primary-foreground", ["primary"], 4.5);
    assertRatio(block, "accent-foreground", ["accent"], 4.5);
  });
}
