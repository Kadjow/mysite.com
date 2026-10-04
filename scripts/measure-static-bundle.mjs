import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";

const [, , out = "docs/superpowers/baselines/e0/static-bundle.json"] = process.argv;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

const totals = { buildId: (await readFile(".next/BUILD_ID", "utf8")).trim(), js: { raw: 0, gzip: 0, files: 0 }, css: { raw: 0, gzip: 0, files: 0 } };
for await (const file of walk(".next/static")) {
  const kind = file.endsWith(".js") ? "js" : file.endsWith(".css") ? "css" : null;
  if (!kind) continue;
  const content = await readFile(file);
  totals[kind].raw += content.length;
  totals[kind].gzip += gzipSync(content, { level: 9 }).length;
  totals[kind].files += 1;
}
await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(totals, null, 2)}\n`);
console.log(totals);
