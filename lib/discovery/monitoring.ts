import { Redis } from "@upstash/redis";
import { authorized } from "./indexnow.mjs";
import targets from "@/content/target-queries.json";
import { trafficReport } from "./traffic-store";
import { publicPages } from "./catalog.mjs";
import { Resend } from "resend";

const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"};
export const monitorResponse=(data:unknown,status=200)=>Response.json(data,{status,headers});
export function monitorGate(request:Request){
  if(process.env.VERCEL_ENV!=="production" || process.env.DISCOVERY_MONITORING_ENABLED!=="true")return monitorResponse({disabled:true},404);
  if(!authorized(request.headers.get("authorization"),process.env.CRON_SECRET))return monitorResponse({error:"Unauthorized"},401);
  return null;
}
function client(){
  return process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN?Redis.fromEnv():null;
}
type RankResult={query:string,position:number|null,status:"ok"|"error"};
const day=()=>new Date().toISOString().slice(0,10);
export async function trackRanks(){
 const redis=client(), apiKey=process.env.SERPAPI_API_KEY;
 if(!redis||!apiKey||process.env.DISCOVERY_PAID_RANK_TRACKING!=="true")return monitorResponse({disabled:true},404);
 const today=day(), runKey="discovery:rank:run:"+today;
 const acquired=await redis.set(runKey,"started",{nx:true,ex:86400});
 if(!acquired)return monitorResponse({alreadyRun:true});
 const limit=Math.min(50,Math.max(1,Number(process.env.DISCOVERY_RANK_QUERY_LIMIT)||5));
 const selected=targets.slice(0,limit);
 const results:RankResult[]=[];
 for(let i=0;i<selected.length;i+=10){
  const batch=await Promise.all(selected.slice(i,i+10).map(async(query):Promise<RankResult>=>{
   try{
    const url=new URL("https://serpapi.com/search.json");
    for(const [k,v] of Object.entries({engine:"google",q:query,gl:"us",hl:"en",num:"10",api_key:apiKey}))url.searchParams.set(k,v);
    const response=await fetch(url,{signal:AbortSignal.timeout(7000),cache:"no-store"});
    if(!response.ok)throw new Error("Provider failed");
    const data=await response.json() as {organic_results?:{position?:number;link?:string}[];error?:string};
    if(data.error)throw new Error("Provider error");
    const result=data.organic_results?.find(item=>{try{const host=new URL(item.link??"").hostname;return host==="kindredstars.org"||host.endsWith(".kindredstars.org");}catch{return false;}});
    return {query,position:typeof result?.position==="number"?result.position:null,status:"ok"};
   }catch{return {query,position:null,status:"error"};}
  }));
  results.push(...batch);
 }
 await redis.set("discovery:ranks:"+today,results,{ex:90*86400});
 return monitorResponse({queries:results.length,successful:results.filter(r=>r.status==="ok").length});
}
export async function weeklyReport(){
 const redis=client();
 if(!redis || !process.env.RESEND_API_KEY || !process.env.DISCOVERY_REPORT_TO || !process.env.DISCOVERY_REPORT_FROM || process.env.DISCOVERY_WEEKLY_EMAIL!=="true")return monitorResponse({disabled:true},404);
 const today=day(), acquired=await redis.set("discovery:weekly:run:"+today,"started",{nx:true,ex:86400});
 if(!acquired)return monitorResponse({alreadyRun:true});
 const [bots,referrals,ranks,old]=await Promise.all([trafficReport("bot",7),trafficReport("referral",7),redis.get<RankResult[]>("discovery:ranks:"+today),redis.get<RankResult[]>("discovery:ranks:"+new Date(Date.now()-7*86400000).toISOString().slice(0,10))]);
 const sum=(rows:Awaited<ReturnType<typeof trafficReport>>)=>rows?rows.reduce((n,row)=>n+Object.values(row.counts).reduce((a,b)=>a+Number(b),0),0):"not enabled";
 const changes=(ranks??[]).filter(r=>r.status==="ok").map(r=>{
  const previous=old?.find(o=>o.query===r.query&&o.status==="ok");
  const now=r.position??"not found in top results";
  return r.query+": "+now+(previous?" (previous: "+(previous.position??"not found")+")":"");
 });
 const report=["Kindred Stars weekly discovery report — "+today,"AI crawler requests (7 days): "+sum(bots),"AI referral requests (7 days): "+sum(referrals),"Published discovery pages: "+publicPages.length,"Citations and backlinks: not configured",changes.length?"Rank observations:\n"+changes.join("\n"):"Rank tracking not available for this date.","Counts are observed requests and sampled search results, not unique visitors, verified citations or guarantees."].join("\n\n");
 const resend=new Resend(process.env.RESEND_API_KEY);
 const sent=await resend.emails.send({from:process.env.DISCOVERY_REPORT_FROM,to:process.env.DISCOVERY_REPORT_TO,subject:"Kindred Stars weekly discovery report",text:report});
 if(sent.error){await redis.del("discovery:weekly:run:"+today);return monitorResponse({error:"Email delivery provider rejected request"},502);}
 return monitorResponse({sent:true});
}
