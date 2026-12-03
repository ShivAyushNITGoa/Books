import{serve}from'../../../tools/server.mjs';
const port=Number(process.env.PORT||5001);await serve({port,host:'0.0.0.0',entry:'/projects/carrier-launch/index.html?mode=live&v=2'});console.log(`Runway at Sea · revision02 · live only on 0.0.0.0:${port}`);
