import { jsonFeed } from "@/lib/discovery/feeds.mjs";
export const dynamic = "force-static";
export function GET(){return Response.json(jsonFeed(),{headers:{"Content-Type":"application/feed+json; charset=utf-8","Cache-Control":"public, s-maxage=3600"}});}
