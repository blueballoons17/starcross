import { sitemapUrls, sitemapResponse } from "@/lib/discovery/sitemaps.mjs";

export const dynamic = "force-static";
export const revalidate = 3600;
export function GET() {
  return sitemapResponse(sitemapUrls("comparisons"));
}
