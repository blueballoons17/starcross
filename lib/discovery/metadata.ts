import type { Metadata } from "next";
import { brand } from "@/lib/discovery/brand.mjs";
import { publicPages } from "@/lib/discovery/catalog.mjs";

export function publicMetadata(path: string): Metadata {
  const page = publicPages.find((item) => item.path === path);
  if (!page) throw new Error("No approved public metadata for " + path);
  const title = page.seoTitle;
  const description = page.seoDescription;
  const canonical = brand.origin + path;
  const image = brand.origin + "/api/discovery-og?path=" + encodeURIComponent(path);
  return {
    title,
    description,
    alternates: { canonical, types: { "application/rss+xml": "/feed.xml", "application/feed+json": "/feed.json" } },
    robots: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
    openGraph: { title, description, url: canonical, siteName: brand.name, ...(page.article ? { type: "article" as const, publishedTime: page.article.publishedAt, modifiedTime: page.article.lastmod, authors: [brand.origin + "/authors/kindred-stars"] } : { type: "website" as const }), locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: "Kindred Stars — astrology-based dating" }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

