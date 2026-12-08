import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5016),host:'0.0.0.0',entry:'/projects/bleed-hole/index.html?build=bleed-r03'});
web.server.prependListener('request',(req,res)=>{const original=res.writeHead;res.writeHead=function(status,headers){return original.call(this,status,{...headers,'Cache-Control':'no-store, max-age=0'});};});
console.log(`The Tiny Hole · airplane bleed hole · R01 · connected world · voice-24 · fast pace · live preview only · port ${web.port}`);
