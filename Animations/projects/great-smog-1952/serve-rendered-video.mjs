// Serves the rendered artifact, not the Canvas review. Read-only, range-enabled.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from '../../tools/server.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'output');
const report=JSON.parse(await fs.readFile(path.join(out,'revision-04-render-report.json'),'utf8'));
if(!report.passed)throw Error('A completed render is required');
await fs.copyFile(path.join(dir,'rendered-video.html'),path.join(out,'index.html'));
const server=await serve(out,{port:3341,host:'0.0.0.0'});
console.log('Rendered Great Smog of London video: http://0.0.0.0:'+server.port);
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,async()=>{await server.close();process.exit(0);});
