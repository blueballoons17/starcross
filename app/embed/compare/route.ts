import apps from "@/content/apps.json";
const escape = (s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
export function GET(request:Request){
  const params=new URL(request.url).searchParams;
  const a=apps.find(p=>p.id===(params.get("a")??"hinge")), b=apps.find(p=>p.id===(params.get("b")??"kindred-stars"));
  if(!a||!b||a.id===b.id)return new Response("Choose two distinct app IDs.",{status:400});
  const rows=[a,b].map(app=>'<tr><th scope="row">'+escape(app.name)+'</th><td>'+escape(app.bestFor)+'</td><td>'+escape(app.price)+'</td></tr>').join("");
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dating app comparison | Kindred Stars</title><style>body{font:15px system-ui;margin:0;background:#faf8f4;color:#182035;padding:16px}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #ddd}h1{font-size:22px}a{color:#30367a}</style><main><h1>Compare dating apps</h1><table><thead><tr><th>App</th><th>Best for</th><th>Pricing</th></tr></thead><tbody>'+rows+'</tbody></table><p>Prices and availability can change. Feature comparison only, not an endorsement or success prediction.</p><a href="https://www.kindredstars.org/vs" target="_blank" rel="noopener noreferrer">More comparisons from Kindred Stars</a></main></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors *; base-uri 'none'; form-action 'none'","X-Robots-Tag":"noindex","Cache-Control":"public, s-maxage=3600"}});
}
