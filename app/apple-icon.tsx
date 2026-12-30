import { ImageResponse } from "next/og";
export const size={width:180,height:180};
export const contentType="image/png";
export default function Icon(){return new ImageResponse(<div style={{width:"100%",height:"100%",background:"#10142b",display:"flex",alignItems:"center",justifyContent:"center",color:"#e7c9a8",fontSize:108}}>✦</div>,size);}
