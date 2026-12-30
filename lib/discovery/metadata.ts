import type { Metadata } from "next";
import { brand } from "@/lib/discovery/brand.mjs";
import pages from "@/content/public-pages.json";

export function publicMetadata(path: string): Metadata {
  const page = pages.find((item) => item.path === path);
  if (!page) throw new Error("No approved public metadata for " + path);
  const title = page.seoTitle;
  const description = page.seoDescription;
  const canonical = brand.origin + path;
  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
    openGraph: { title, description, url: canonical, siteName: brand.name, type: "website", locale: "en_US",
      images: [{ url: brand.image, width: 1200, height: 630, alt: "Kindred Stars — astrology-based dating" }] },
    twitter: { card: "summary_large_image", title, description, images: [brand.image] },
  };
}
