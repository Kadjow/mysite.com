import type { MetadataRoute } from "next";

import { ptBR as content } from "@/i18n/locales/pt-BR";

const base = "https://devdag.com.br";

/** Lista as páginas públicas. Novos cases entram sozinhos a partir do conteúdo. */
export default function sitemap(): MetadataRoute.Sitemap {
  const cases = Object.values(content.cases).map((study) => ({
    url: `${base}/projetos/${study.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const pages = content.projects.items
    .filter((item) => item.hasPage)
    .map((item) => ({ url: `${base}/projetos/${item.slug}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  return [{ url: base, changeFrequency: "monthly", priority: 1 }, ...cases, ...pages];
}
