import type { Metadata } from "next";
import { Fraunces, Geist_Mono, Manrope } from "next/font/google";

import { RevealObserver } from "@/components/motion/reveal-observer";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { getCurrentContent, getCurrentLocale } from "@/i18n";
import { motionBootstrapScript } from "@/lib/motion/policy";

import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

// Only used below the fold (About quote, project learnings): not worth competing with the hero for bandwidth.
const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getCurrentContent();

  return {
    title: content.site.metadata.title,
    description: content.site.metadata.description,
    keywords: content.site.metadata.keywords,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getCurrentLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${manrope.variable} ${fraunces.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootstrapScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          {children}
          <RevealObserver />
        </ThemeProvider>
      </body>
    </html>
  );
}
