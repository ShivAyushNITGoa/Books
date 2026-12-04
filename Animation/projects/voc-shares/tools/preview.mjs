import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5013),host:'0.0.0.0',entry:'/projects/voc-shares/index.html?build=voc-r04'});
web.server.prependListener('request',(req,res)=>{const original=res.writeHead;res.writeHead=function(status,headers){return original.call(this,status,{...headers,'Cache-Control':'no-store, max-age=0'});};});
console.log(`Pieces of an Empire · VOC R04 · live preview only · port ${web.port}`);
