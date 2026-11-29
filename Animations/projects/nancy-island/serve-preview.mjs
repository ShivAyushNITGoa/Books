import path from 'node:path';import {fileURLToPath} from 'node:url';import {serve} from '../../tools/server.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url));const server=await serve(dir,{port:3342,host:'0.0.0.0'});console.log('The Ship That Became an Island — 3D narrated preview on port '+server.port);
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,async()=>{await server.close();process.exit(0);});
