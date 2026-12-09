import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5023),host:'0.0.0.0',entry:'/projects/jacquard-loom/index.html?build=loom-r02'});
web.server.prependListener('request',(req,res)=>{const original=res.writeHead;res.writeHead=function(status,headers){return original.call(this,status,{...headers,'Cache-Control':'no-store, max-age=0'});};});
console.log(`The Jacquard Loom · R01 · connected world · voice-24 · calm camera · live preview only · port ${web.port}`);
