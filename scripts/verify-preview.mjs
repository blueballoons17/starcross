import assert from "node:assert/strict";
import paths from "../content/public-paths.json" with {type:"json"};
import articles from "../content/editorial.json" with {type:"json"};
const base=process.env.DISCOVERY_PREVIEW_URL;
if(!base||!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(base))throw new Error("Set DISCOVERY_PREVIEW_URL to the exact HTTPS Vercel preview.");
const origin="https://www.kindredstars.org";
const headers=process.env.VERCEL_AUTOMATION_BYPASS_SECRET?{"x-vercel-protection-bypass":process.env.VERCEL_AUTOMATION_BYPASS_SECRET}:{};
async function get(path){const r=await fetch(base+path,{headers,redirect:"manual",signal:AbortSignal.timeout(20000)});assert.equal(r.status,200,path);return r;}
for(const path of paths){
 const res=await get(path), html=await res.text();
 assert.match(html,/<title>[^<]+<\/title>/,path+" title");
 assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'),path+" canonical");
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,path+" single H1");
 assert.ok(html.includes('name="description"'),path+" description");
}
for(const a of articles){
 const path=(a.kind==="guide"?"/guides/":a.kind==="comparison"?"/vs/":"/")+a.slug;
 const r=await get(path+"?format=md");assert.match(r.headers.get("content-type")??"",/^text\/markdown/);
 if(a.kind!=="guide"){const html=await (await get(path)).text();assert.match(html,/<table(?:\s|>)/);}
}
for(const path of ["/feed.xml","/feed.json","/api/apps","/api/stats","/api/compare?a=hinge&b=bumble","/api/cities","/openapi.json","/sitemap.xml","/llms.txt","/llms-full.txt","/api/discovery-og?path=%2F","/embed/compare?a=hinge&b=kindred-stars"])await get(path);
const csv=await (await get("/zodiac-compatibility-matrix.csv")).text();assert.equal(csv.trim().split("\n").length,145);
const privateResponse=await fetch(base+"/admin/llm-traffic",{headers,redirect:"manual"});assert.ok([401,403,404].includes(privateResponse.status));
console.log("Preview smoke checks passed");
