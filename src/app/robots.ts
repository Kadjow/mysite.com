import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/demos/"] }],
    sitemap: "https://devdag.com.br/sitemap.xml",
    host: "https://devdag.com.br",
  };
}
