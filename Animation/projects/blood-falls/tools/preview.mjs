import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5016),host:'0.0.0.0',entry:'/projects/blood-falls/index.html?build=blood-r05'});
web.server.prependListener('request',(req,res)=>{const original=res.writeHead;res.writeHead=function(status,headers){return original.call(this,status,{...headers,'Cache-Control':'no-store, max-age=0'});};});
console.log(`Blood Falls · the glacier that bleeds · R03 · connected world · voice-24 VO · live preview only · port ${web.port}`);
