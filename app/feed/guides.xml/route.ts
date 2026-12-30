import { rss } from "@/lib/discovery/feeds.mjs";
export const dynamic = "force-static";
export function GET() {return new Response(rss("Guides","/feed/guides.xml"), {headers:{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, s-maxage=3600"}});}
