import { monitorGate, weeklyReport, monitorResponse } from "@/lib/discovery/monitoring";
export const runtime="nodejs";
export const maxDuration=60;
export async function GET(request:Request){const denied=monitorGate(request); if(denied)return denied;try{return await weeklyReport();}catch{return monitorResponse({error:"Monitoring storage or provider unavailable"},503);}}
