import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { createHash } from "node:crypto";
import apps from "@/content/apps.json";
import stats from "@/content/stats.json";
import cities from "@/content/cities.json";
const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Methods":"GET, OPTIONS", "Access-Control-Allow-Headers":"Accept", "Cache-Control":"public, s-maxage=300"};
let limiter: Ratelimit | undefined;
if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
  limiter = new Ratelimit({redis: Redis.fromEnv(), limiter:Ratelimit.fixedWindow(120,"1 m"), prefix:"discovery:public-api"});
}
const local = new Map<string,{minute:number,count:number}>();
async function permitted(request: Request) {
  const address = (request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0];
  const minute = Math.floor(Date.now()/60000);
  const id = createHash("sha256").update(String(Math.floor(minute/1440))+":"+address).digest("hex");
  try { if (limiter) return (await limiter.limit(id)).success; } catch { /* bounded instance-local fallback */ }
  if (local.size>2000) local.clear();
  const previous=local.get(id);
  const count=previous?.minute===minute ? previous.count+1 : 1;
  local.set(id,{minute,count});
  return count<=120;
}
export function options(){return new Response(null,{status:204,headers});}
export async function publicApi(request:Request, kind:"apps"|"stats"|"compare"|"cities") {
  if (!await permitted(request)) return Response.json({error:"Rate limit exceeded."},{status:429,headers:{...headers,"Cache-Control":"no-store","Retry-After":"60"}});
  if(kind==="apps") return Response.json({apps,coverage:"Reviewed catalog; not exhaustive. Verify current details with the provider."},{headers});
  if(kind==="stats") return Response.json({stats},{headers});
  if(kind==="cities") return Response.json({cities,coverage:"Reviewed city catalog; not exhaustive. Population is not app membership."},{headers});
  const url=new URL(request.url);
  const a=apps.find(app=>app.id===url.searchParams.get("a"));
  const b=apps.find(app=>app.id===url.searchParams.get("b"));
  if(!a || !b || a.id===b.id) return Response.json({error:"Provide two distinct reviewed app IDs."},{status:400,headers:{...headers,"Cache-Control":"no-store"}});
  return Response.json({apps:[a,b],methodology:"Feature comparison; no ranking or relationship success claims."},{headers});
}
