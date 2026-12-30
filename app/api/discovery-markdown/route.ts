import { publicPages } from "@/lib/discovery/catalog.mjs";
import { brand } from "@/lib/discovery/brand.mjs";
export function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("path");
  const page = publicPages.find(page => page.path === path && page.article);
  if (!page) return new Response("No full-text Markdown is available for this path.",{status:404});
  const markdown = "# "+page.title+"\n\nCanonical: "+brand.origin+page.path+"\n\n"+page.markdown.replace(/\]\((\/[^)]*)\)/g,"]("+brand.origin+"$1)")+"\n";
  return new Response(markdown,{headers:{"Content-Type":"text/markdown; charset=utf-8","Cache-Control":"public, s-maxage=3600","Vary":"Accept","Link":"<"+brand.origin+page.path+">; rel=\"canonical\""}});
}
