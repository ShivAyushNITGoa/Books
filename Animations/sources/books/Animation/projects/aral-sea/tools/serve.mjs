#!/usr/bin/env node
import {serve} from '../../../tools/server.mjs';
const port=Number(process.env.PORT||3455);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
const web=await serve({port,entry:'/projects/aral-sea/index.html'});
console.log(`Aral Sea film preview ready at http://0.0.0.0:${web.port}/projects/aral-sea/index.html`);
console.log('REVISION 8: 151 shots / 23 scene setups / max 2.33 seconds per shot / 176 scene-specific camera corridors, each scene a unique direction.');
console.log('Voice-04 / unchanged 1.2x narration / licensed external SFX / detailed Natural Earth maps / fast multi-angle cameras / acoustic current-word caption highlight / CC and scene seeking. Full video export has NOT started.');
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,async()=>{await web.close();process.exit(0);});
