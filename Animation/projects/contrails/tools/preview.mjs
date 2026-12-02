import{serve}from'../../../tools/server.mjs';
const port=Number(process.env.PORT||4999);await serve({port,host:'0.0.0.0',entry:'/projects/contrails/index.html?mode=live&v=10'});console.log(`The Cloud Artist · portrait review on 0.0.0.0:${port} · final 2K export awaits selection`);
