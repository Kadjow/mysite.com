import type { NextConfig } from "next";

/**
 * Demos ao vivo servidas como arquivos estáticos em /public/demos.
 * Cada demo é um SPA: rotas internas caem no index.html dela.
 */
const demoCsp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  async redirects() {
    // Endereços antigos ou alternativos apontam sempre para o domínio principal.
    return ["devdag.vercel.app", "www.devdag.com.br"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://devdag.com.br/:path*",
      permanent: true,
    }));
  },
  async rewrites() {
    return {
      beforeFiles: [
        // A lógica do ClawDex roda num servidor privado; o site só repassa as mensagens da demo.
        { source: "/api/clawdex", destination: "https://clawdex-demo-api-fg4m.vercel.app/api/clawdex" },
      ],
      afterFiles: [
        // Página própria do Djow, em /public/projetos/djow (gerada no repositório dele).
        { source: "/projetos/djow", destination: "/projetos/djow/index.html" },
      ],
      fallback: [
        { source: "/demos/flow", destination: "/demos/flow/index.html" },
        { source: "/demos/flow/:path*", destination: "/demos/flow/index.html" },
        { source: "/demos/spark", destination: "/demos/spark/index.html" },
        { source: "/demos/clawdex", destination: "/demos/clawdex/index.html" },
        { source: "/demos/fidelidade", destination: "/demos/fidelidade/index.html" },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/demos/:app(flow|spark|clawdex|fidelidade)/:path*",
        headers: [
          { key: "Content-Security-Policy", value: demoCsp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        source: "/demos/:app(flow|spark|clawdex|fidelidade)/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
