import {serve} from '../../tools/server.mjs';
const port=Number(process.env.PORT||3450);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
const web=await serve({port,entry:'/projects/planet-world/index.html'});
console.log(`Planet World: http://0.0.0.0:${web.port}/projects/planet-world/index.html`);
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{await web.close();process.exit(0);});
