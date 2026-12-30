import type { MetadataRoute } from "next";
import { brand } from "@/lib/discovery/brand.mjs";
export default function manifest(): MetadataRoute.Manifest {
  return {name:brand.name,short_name:brand.name,description:brand.description,start_url:"/",display:"standalone",background_color:"#080B18",theme_color:"#080B18",icons:[{src:"/icon",sizes:"192x192",type:"image/png"},{src:"/apple-icon",sizes:"180x180",type:"image/png"}]};
}
