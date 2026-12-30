import test from "node:test";
import assert from "node:assert/strict";
import { publicPages, editorial } from "../lib/discovery/catalog.mjs";
import { feedItems, rss, jsonFeed } from "../lib/discovery/feeds.mjs";
import { relatedPages } from "../lib/discovery/related.mjs";
import { classifyTraffic } from "../lib/discovery/traffic.mjs";
import { readFileSync } from "node:fs";

test("feeds contain approved canonical public pages only",()=>{
 const items=feedItems();
 assert.equal(items.length,editorial.length);
 assert.ok(items.every(i=>publicPages.some(p=>"https://www.kindredstars.org"+p.path===i.url)));
 assert.equal(jsonFeed().version,"https://jsonfeed.org/version/1.1");
 assert.ok(rss("Guides").includes("/guides/"));
 assert.ok(rss("News").includes("/changelog"));
});
test("related articles exclude themselves and only link to approved pages",()=>{
 for(const article of editorial){
   const related=relatedPages(article);
   assert.equal(related.length,5);
   assert.ok(related.every(p=>p.article?.slug!==article.slug||!p.article));
   assert.equal(new Set(related.map(p=>p.path)).size,related.length);
 }
});
test("AI traffic counts only recognized bot labels and exact referrer domains",()=>{
 assert.deepEqual(classifyTraffic("Mozilla GPTBot/1.0",""),{kind:"bot",source:"GPTBot"});
 assert.deepEqual(classifyTraffic("browser","https://chatgpt.com/c/private"),{kind:"referral",source:"chatgpt.com"});
 assert.equal(classifyTraffic("browser","https://chatgpt.com.evil.example"),null);
 assert.equal(classifyTraffic("browser","not a URL"),null);
});
test("public OpenAPI contains only intended read-only editorial endpoints",()=>{
 const spec=JSON.parse(readFileSync(new URL("../public/openapi.json",import.meta.url)));
 assert.deepEqual(Object.keys(spec.paths).sort(),["/api/apps","/api/cities","/api/compare","/api/stats"]);
 assert.ok(Object.values(spec.paths).every(path=>Object.keys(path).length===1&&path.get));
});
test("only genuinely published markets are eligible for locale metadata",()=>{
 const locales=JSON.parse(readFileSync(new URL("../content/locales.json",import.meta.url)));
 assert.deepEqual(locales.markets.filter(m=>m.published).map(m=>m.locale),["en-US"]);
});
