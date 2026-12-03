import{serve}from'../../../tools/server.mjs';
// A new origin and an explicit latest route avoid reusing an already-open iframe
// or an older root redirect. This wrapper is project-local; shared server stays unchanged.
const port=Number(process.env.PORT||5002),build='r04-preview-refresh-1';
const web=await serve({port,host:'0.0.0.0',entry:`/projects/carrier-launch/latest.html?mode=live&build=${build}&t=26.5`});
web.server.prependListener('request',(req,res)=>{
 const u=new URL(req.url,'http://preview');
 if(u.pathname==='/projects/carrier-launch/latest.html')req.url='/projects/carrier-launch/index.html'+u.search;
 const original=res.writeHead;
 res.writeHead=function(status,reasonOrHeaders,maybeHeaders){
  const headers={...(typeof reasonOrHeaders==='string'?maybeHeaders:reasonOrHeaders),'Cache-Control':'no-store, max-age=0','Pragma':'no-cache','Expires':'0'};
  return typeof reasonOrHeaders==='string'?original.call(this,status,reasonOrHeaders,headers):original.call(this,status,headers);
 };
});
console.log(`Runway at Sea · LATEST R04 · ${build} · live preview only · 0.0.0.0:${web.port}`);
