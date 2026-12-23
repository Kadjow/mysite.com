import type { Metadata, Viewport } from "next";
import Script from "next/script";

import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-mono/400.css";

import { ClickTracker } from "@/components/analytics/click-tracker";
import { ConsentBanner } from "@/components/analytics/consent-banner";
import { GoogleTagManager } from "@/components/analytics/gtm";
import { Splash, splashScript } from "@/components/brand/splash";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { getCurrentContent } from "@/i18n";

import "./globals.css";

const siteUrl = "https://devdag.com.br";

// Dados estruturados: dizem aos buscadores quem é a pessoa por trás do site.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Diogo Arthur Gulhak",
  alternateName: "Dev DAG",
  jobTitle: "Engenheiro de software",
  image: `${siteUrl}/diogo-gulhak-retrato.jpg`,
  url: siteUrl,
  email: "mailto:dgulhak@gmail.com",
  address: { "@type": "PostalAddress", addressLocality: "Cascavel", addressRegion: "PR", addressCountry: "BR" },
  sameAs: ["https://www.linkedin.com/in/dagulhak/", "https://github.com/Kadjow"],
  knowsAbout: ["Engenharia de software", "Next.js", "TypeScript", "Flutter", "IA aplicada", "Produto digital"],
};

export async function generateMetadata(): Promise<Metadata> {
  const { content, locale } = await getCurrentContent();

  return {
    metadataBase: new URL(siteUrl),
    title: { default: content.metadata.title, template: "%s · dag." },
    description: content.metadata.description,
    authors: [{ name: "Diogo Arthur Gulhak", url: siteUrl }],
    openGraph: {
      type: "website",
      url: siteUrl,
      siteName: "dag. · Diogo Arthur Gulhak",
      title: content.metadata.title,
      description: content.metadata.description,
      locale: locale.replace("-", "_"),
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf7" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { content, locale } = await getCurrentContent();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <Script id="dag-splash" strategy="beforeInteractive">
          {splashScript}
        </Script>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <GoogleTagManager />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <Splash name={content.splash.name} />
          {children}
          <ConsentBanner consent={content.ui.consent} />
          <ClickTracker />
        </ThemeProvider>
      </body>
    </html>
  );
}
