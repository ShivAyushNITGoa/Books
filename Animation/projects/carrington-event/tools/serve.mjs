#!/usr/bin/env node
import {serve} from '../../../tools/server.mjs';
const port=Number(process.env.PORT||3433);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
const web=await serve({port,entry:'/projects/carrington-event/index.html'});
console.log(`Carrington landscape film: http://0.0.0.0:${web.port}/projects/carrington-event/index.html`);
console.log('Play uses the complete approved voice-04 narration; seek and CC are available.');
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{
  await web.close();
  process.exit(0);
});
