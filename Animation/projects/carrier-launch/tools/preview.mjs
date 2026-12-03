import{serve}from'../../../tools/server.mjs';
import{existsSync,readFileSync}from'node:fs';
const durableReady=existsSync(new URL('../delivery/runway-at-sea-2k.mp4',import.meta.url))&&JSON.parse(readFileSync(new URL('../render-policy.json',import.meta.url))).deliveryReady;
// A new origin and an explicit latest route avoid reusing an already-open iframe
// or an older root redirect. This wrapper is project-local; shared server stays unchanged.
const port=Number(process.env.PORT||5003),build='r05-final-polish-1',mode=process.env.PREVIEW_MODE==='live'?'live':process.env.PREVIEW_MODE==='video'||durableReady?'video':'live';
const web=await serve({port,host:'0.0.0.0',entry:`/projects/carrier-launch/latest.html?mode=${mode}&build=${build}&t=${mode==='live'?26.5:0}`});
web.server.prependListener('request',(req,res)=>{
 const u=new URL(req.url,'http://preview');
 if(u.pathname==='/projects/carrier-launch/latest.html')req.url='/projects/carrier-launch/index.html'+u.search;
 const original=res.writeHead;
 res.writeHead=function(status,reasonOrHeaders,maybeHeaders){
  const headers={...(typeof reasonOrHeaders==='string'?maybeHeaders:reasonOrHeaders),'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','Expires':'0'};
  return typeof reasonOrHeaders==='string'?original.call(this,status,reasonOrHeaders,headers):original.call(this,status,headers);
 };
});
console.log(`Runway at Sea · LATEST R05 · ${build} · ${mode} preview · 0.0.0.0:${web.port}`);
