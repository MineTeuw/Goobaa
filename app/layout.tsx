import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

import "./globals.css";
import { getSiteUrl } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Gooba Client — Free Cheating Minecraft Client for Fabric 1.21.11 (Base Finder)",
    template: "%s | Gooba Client",
  },
  description:
    "Gooba Client is a free cheating Minecraft client for Fabric 1.21.11. Its Base & Find module scans loaded chunks and locates player bases, alongside combat, player, render and misc modules. Free download for Windows, macOS and Linux.",
  applicationName: "Gooba Client",
  keywords: [
    "Gooba Client",
    "cheating minecraft client",
    "minecraft cheat client",
    "minecraft base finder",
    "find player bases",
    "minecraft client download",
    "Minecraft client",
    "Minecraft Fabric mod",
    "Fabric 1.21.11",
    "Minecraft Java Edition 1.21.11",
    "Minecraft utility mod",
    "Gooba download",
  ],
  authors: [{ name: "Gooba Client" }],
  creator: "Gooba Client",
  publisher: "Gooba Client",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Gooba Client",
    title: "Gooba Client — Free Cheating Minecraft Client for Fabric 1.21.11 (Base Finder)",
    description:
      "A free cheating Minecraft client for Fabric 1.21.11 with a base-finding module that locates player bases, plus combat, player, render and misc modules.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Gooba Client" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gooba Client — Free Cheating Minecraft Client for Fabric 1.21.11 (Base Finder)",
    description:
      "A free cheating Minecraft client for Fabric 1.21.11 with a base-finding module that locates player bases, plus combat, player, render and misc modules.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "gaming",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#06010d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} ${mono.variable}`}>
      <body className="min-h-dvh bg-ink-950 text-mist-100 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gooba-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}