import{serve}from'../../../tools/server.mjs';
const port=Number(process.env.PORT||5001);await serve({port,host:'0.0.0.0',entry:'/projects/carrier-launch/index.html?mode=live&v=1'});console.log(`Runway at Sea · new portrait film on 0.0.0.0:${port}`);
