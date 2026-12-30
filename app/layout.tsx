import type { Metadata, Viewport } from "next";
import { brand } from "@/lib/discovery/brand.mjs";
import localFont from "next/font/local";
import "./globals.css";
import { SessionProvider } from "@/components/SessionProvider";
import { PostHogProvider } from "@/components/PostHogProvider";
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";
import { OrganizationSchema, WebSiteSchema } from "@/components/schema";

const inter = localFont({ src: "./fonts/InterVariable.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const playfair = localFont({
  src: [
    { path: "./fonts/PlayfairDisplay.ttf", weight: "400 900", style: "normal" },
    { path: "./fonts/PlayfairDisplay-Italic.ttf", weight: "400 900", style: "italic" },
  ],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});
const cinzel = localFont({
  src: "./fonts/Cinzel.ttf",
  variable: "--font-cinzel",
  weight: "400 900",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.origin),
  alternates: { types: { "application/rss+xml": "/feed.xml", "application/feed+json": "/feed.json" } },
  title: "Kindred Stars | Astrology-Based Dating & Compatibility",
  description: "Explore astrology-based dating, discover profiles and use compatibility insights to start conversations with Kindred Stars.",
  openGraph: {
    title: "Kindred Stars | Find Your Cosmic Counterpart",
    description: "Discover meaningful connections through celestial alignment.",
    url: "https://www.kindredstars.org",
    siteName: "Kindred Stars",
    images: [
      {
        url: "https://www.kindredstars.org/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Kindred Stars — Find Your Cosmic Counterpart",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kindred Stars | Find Your Cosmic Counterpart",
    description: "Discover meaningful connections through celestial alignment.",
    images: ["https://www.kindredstars.org/og-image.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} ${cinzel.variable} font-sans min-h-screen bg-[#080B18] text-stone-100 antialiased`}>
        <OrganizationSchema />
        <WebSiteSchema />
        <SessionProvider>
          <PostHogProvider>
            <div className="relative">
              {children}
            </div>
            <Toaster />
          </PostHogProvider>
        </SessionProvider>
        <Analytics />
      </body>
    </html>
  );
}

