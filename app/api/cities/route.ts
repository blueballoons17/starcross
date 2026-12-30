import { publicApi, options } from "@/lib/discovery/public-api";
export const runtime = "nodejs";
export function GET(request:Request){return publicApi(request,"cities");}
export const OPTIONS=options;
