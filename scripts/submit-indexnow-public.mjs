import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { publicPages, articlePath } from "../lib/discovery/catalog.mjs";
import { indexNowPayload } from "../lib/discovery/indexnow.mjs";
import { ORIGIN } from "../lib/discovery/sitemaps.mjs";
const root = new URL("../", import.meta.url);
const full = readFileSync(new URL("public/llms-full.txt", root), "utf8").trim();
const keyFile = indexNowPayload(["/"]).keyLocation;
const expectedKey = indexNowPayload(["/"]).key;
const git = (...args) => execFileSync("git", args, {encoding:"utf8",stdio:["ignore","pipe","pipe"]}).trim();
const fullSubmission = process.argv.includes("--all");
function changedPaths() {
  if (fullSubmission) return publicPages.map(p=>p.path);
  const before = process.env.INDEXNOW_BEFORE_SHA;
  if (!before || !/^[0-9a-f]{40}$/i.test(before) || /^0+$/.test(before)) throw new Error("Missing trusted previous commit; use deliberate manual --all submission.");
  const changed = new Set(git("diff","--name-only",before,"HEAD").split("\n"));
  let previous=[];
  try {previous=JSON.parse(git("show",before+":content/public-pages.json"));}catch{}
  try {previous.push(...JSON.parse(git("show",before+":content/editorial.json")).map(article=>({path:articlePath(article),article})));}catch{}
  const old=new Map(previous.map(p=>[p.path,p]));
  return publicPages.filter(page=>{
    const prior=old.get(page.path);
    if(!prior || changed.has(page.source) || changeFromShared(page,changed))return true;
    if(page.article)return JSON.stringify(page.article)!==JSON.stringify(prior.article);
    return changed.has(page.contentSource)||page.lastmod!==prior.lastmod||page.markdown!==prior.markdown;
  }).map(page=>page.path);
}
function changeFromShared(page,changed){
 return page.article && ["content/apps.json","content/stats.json","components/discovery/EditorialPage.tsx","lib/discovery/catalog.mjs","lib/discovery/related.mjs"].some(p=>changed.has(p));
}
const paths=changedPaths();
if(!paths.length){console.log("No changed public pages to notify.");process.exit(0);}
const fetchText=async url=>{
  const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{"Cache-Control":"no-cache"}});
  if(!r.ok)throw new Error("Public production endpoint returned "+r.status);
  return (await r.text()).trim();
};
// Only send URLs once the exact discovery corpus and public ownership key are visible on the live origin.
let ready=false;
for(let attempt=0;attempt<20;attempt++){
 try {
  ready=await fetchText(ORIGIN+"/llms-full.txt")===full && await fetchText(keyFile)===expectedKey;
  if(ready)break;
 }catch{}
 if(attempt<19)await new Promise(resolve=>setTimeout(resolve,30000));
}
if(!ready)throw new Error("Production corpus/key does not match this commit; no URLs submitted.");
for(let i=0;i<paths.length;i+=100){
 const batch=paths.slice(i,i+100);
 const payload=indexNowPayload(batch);
 // The IndexNow ownership key is intentionally public; no Vercel or Google credentials are needed.
 const response=await fetch("https://api.indexnow.org/indexnow",{method:"POST",headers:{"Content-Type":"application/json; charset=utf-8"},body:JSON.stringify(payload),redirect:"error",signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new Error("IndexNow submission failed: HTTP "+response.status);
 console.log("IndexNow accepted "+batch.length+" public URL notifications (HTTP "+response.status+"); acceptance does not guarantee indexing.");
}
