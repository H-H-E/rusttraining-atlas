import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

import { AtlasHeader } from "@/components/atlas/atlas-header";
import { FirstRunTour } from "@/components/atlas/first-run-tour";
import { AtlasProvider } from "@/components/atlas/atlas-provider";
import { getCorpus } from "@/lib/atlas/content";

import "./globals.css";

const atlasDisplay = Fraunces({
  variable: "--font-atlas-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const atlasSans = IBM_Plex_Sans({
  variable: "--font-atlas-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const atlasMono = IBM_Plex_Mono({
  variable: "--font-atlas-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "RustTraining Atlas",
    template: "%s | RustTraining Atlas",
  },
  description:
    "A local-first editorial reading shell for Microsoft's RustTraining books, with progress, notes, backups, search, and snippet drafts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const corpus = getCorpus();

  return (
    <html
      lang="en"
      className={`${atlasDisplay.variable} ${atlasSans.variable} ${atlasMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AtlasProvider repoCommit={corpus.repoCommit}>
          <div className="flex min-h-screen flex-col">
            <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50">
              Skip to content
            </a>
            <AtlasHeader />
            <FirstRunTour books={corpus.books} />
            <main id="main-content" className="flex-1">
              {children}
            </main>
          </div>
        </AtlasProvider>
      </body>
    </html>
  );
}
