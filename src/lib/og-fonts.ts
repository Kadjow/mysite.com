import { readFile } from "node:fs/promises";
import { join } from "node:path";

const files = join(process.cwd(), "node_modules", "@fontsource");

/** Fontes da marca para as imagens geradas (ícone e prévia de link). */
export async function loadBrandFonts() {
  const [sora600, sora700, plexMono] = await Promise.all([
    readFile(join(files, "sora", "files", "sora-latin-600-normal.woff")),
    readFile(join(files, "sora", "files", "sora-latin-700-normal.woff")),
    readFile(join(files, "ibm-plex-mono", "files", "ibm-plex-mono-latin-400-normal.woff")),
  ]);
  return [
    { name: "Sora", data: sora600, weight: 600 as const, style: "normal" as const },
    { name: "Sora", data: sora700, weight: 700 as const, style: "normal" as const },
    { name: "Plex Mono", data: plexMono, weight: 400 as const, style: "normal" as const },
  ];
}
