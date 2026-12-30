import { ImageResponse } from "next/og";
import { publicPages } from "@/lib/discovery/catalog.mjs";
import { brand } from "@/lib/discovery/brand.mjs";
export const runtime = "nodejs";
export function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("path") ?? "/";
  const page = publicPages.find(p=>p.path===path);
  if(!page) return new Response("Not found",{status:404});
  return new ImageResponse(<div style={{width:"100%",height:"100%",background:"#10142b",color:"#fff",display:"flex",flexDirection:"column",padding:76,justifyContent:"space-between",border:"12px solid #d8b49b"}}>
    <div style={{display:"flex",alignItems:"center",fontSize:34,letterSpacing:6,color:"#e7c9a8"}}>✦ KINDRED STARS</div>
    <div style={{fontSize:page.title.length>65?52:64,lineHeight:1.15,fontWeight:700,display:"flex",maxWidth:1040}}>{page.title}</div>
    <div style={{display:"flex",fontSize:25,color:"#dedbe9"}}>{brand.origin.replace("https://www.","")}</div>
  </div>,{width:1200,height:630,headers:{"Cache-Control":"public, s-maxage=86400"}});
}
