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
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        { source: "/demos/flow", destination: "/demos/flow/index.html" },
        { source: "/demos/flow/:path*", destination: "/demos/flow/index.html" },
        { source: "/demos/spark", destination: "/demos/spark/index.html" },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/demos/:app(flow|spark)/:path*",
        headers: [
          { key: "Content-Security-Policy", value: demoCsp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        source: "/demos/:app(flow|spark)/assets/:path*",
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
