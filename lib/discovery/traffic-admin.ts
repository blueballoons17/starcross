import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { trafficReport } from "./traffic-store";

const headers = {"Content-Type":"text/html; charset=utf-8", "Cache-Control":"private, no-store", "X-Robots-Tag":"noindex, nofollow"};
const esc = (s: string) => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
export async function trafficDashboard(request: NextRequest, kind: "bot" | "referral") {
  const allowed = (process.env.DISCOVERY_ADMIN_EMAILS ?? "").split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
  const token = allowed.length && process.env.NEXTAUTH_SECRET ? await getToken({req:request,secret:process.env.NEXTAUTH_SECRET}) : null;
  if (!token?.email || !allowed.includes(token.email.toLowerCase())) return new Response("Not found", {status:404,headers});
  let rows;
  try { rows = await trafficReport(kind); } catch { return new Response("Monitoring storage unavailable.", {status:503,headers}); }
  const totals = new Map<string, number>();
  for (const row of rows ?? []) for (const [key, count] of Object.entries(row.counts)) totals.set(key, (totals.get(key) ?? 0) + Number(count));
  const title = kind === "bot" ? "AI crawler traffic" : "AI referral traffic";
  const body = rows ? '<h2>30-day source and page totals</h2><table><thead><tr><th>Source / page</th><th>Requests</th></tr></thead><tbody>' + [...totals].sort((a,b)=>b[1]-a[1]).map(([k,n])=>'<tr><td>'+esc(k.replace("|"," · "))+'</td><td>'+n+'</td></tr>').join("") + '</tbody></table><h2>Daily totals</h2><table><thead><tr><th>UTC date</th><th>Requests</th></tr></thead><tbody>'+ rows.map(row=>'<tr><td>'+row.day+'</td><td>'+Object.values(row.counts).reduce((sum,n)=>sum+Number(n),0)+'</td></tr>').join("")+'</tbody></table>' : '<p>Monitoring is disabled until the discovery flag and Redis configuration are provided.</p>';
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>body{font:16px system-ui;max-width:900px;margin:40px auto;padding:0 20px;color:#182035}table{border-collapse:collapse;width:100%;margin-bottom:24px}th,td{text-align:left;padding:9px;border-bottom:1px solid #ddd}</style><main><h1>'+title+'</h1><p>Counts are observed requests, not verified unique visitors or citations. User-agent labels can be spoofed.</p>'+body+'</main></html>',{headers});
}
