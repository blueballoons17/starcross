import { publicPages } from "./catalog.mjs";
import { brand } from "./brand.mjs";
/** @param {string} value */
export const xml = value => value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
/** @param {string} [group] */
export function feedItems(group) {
  return publicPages.filter(page => page.article && (!group || page.group === group) || group === "News" && page.group === "News" || group === "Research" && page.group === "Research")
    .sort((a,b)=>b.lastmod.localeCompare(a.lastmod)||a.path.localeCompare(b.path)).slice(0,50)
    .map(page=>({id:brand.origin+page.path,url:brand.origin+page.path,title:page.title,summary:page.description,content_text:page.markdown,date_published:(page.article?.publishedAt??page.lastmod)+"T00:00:00Z",date_modified:page.lastmod+"T00:00:00Z"}));
}
/** @param {string} [group] @param {string} [path] */
export function rss(group, path="/feed.xml") {
  const title=brand.name + (group ? " — " + group : " editorial updates");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+xml(title)+'</title><link>'+brand.origin+'</link><description>'+xml(brand.description)+'</description><atom:link href="'+brand.origin+path+'" rel="self" type="application/rss+xml"/>'+feedItems(group).map(item=>'<item><title>'+xml(item.title)+'</title><link>'+item.url+'</link><guid isPermaLink="true">'+item.id+'</guid><pubDate>'+new Date(item.date_published).toUTCString()+'</pubDate><description>'+xml(item.summary)+'</description></item>').join("")+'</channel></rss>';
}
export function jsonFeed() { return {version:"https://jsonfeed.org/version/1.1",title:brand.name,home_page_url:brand.origin,feed_url:brand.origin+"/feed.json",description:brand.description,items:feedItems()}; }
