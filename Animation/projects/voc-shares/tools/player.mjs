import{serve}from'../../../tools/server.mjs';
const web=await serve({port:Number(process.env.PORT||5015),host:'0.0.0.0',entry:'/projects/voc-shares/rendered.html?build=voc-r05-rendered'});
console.log(`Pieces of an Empire · R05 rendered native 2K MP4 · port ${web.port}`);
