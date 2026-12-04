import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5016),host:'0.0.0.0',entry:'/projects/jet-thrust/index.html?build=jet-r03'});
web.server.prependListener('request',(req,res)=>{const original=res.writeHead;res.writeHead=function(status,headers){return original.call(this,status,{...headers,'Cache-Control':'no-store, max-age=0'});};});
console.log(`How a Jet Engine Works · R03 · fast pace · SFX · live preview only · port ${web.port}`);
