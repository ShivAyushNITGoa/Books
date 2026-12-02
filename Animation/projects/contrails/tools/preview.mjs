import{serve}from'../../../tools/server.mjs';
const port=Number(process.env.PORT||4999);await serve({port,host:'0.0.0.0',entry:'/projects/contrails/index.html?mode=video&delivery=final&v=13'});console.log(`The Cloud Artist · final 2K video on 0.0.0.0:${port} · completed encoded movie`);
