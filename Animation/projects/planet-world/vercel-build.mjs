// Assemble the standalone public site; only local exploration assets are deployed.
import {cp,mkdir,rm,readdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=path.dirname(fileURLToPath(import.meta.url));
// Support the former Animation root as well as the recommended project root.
const out=process.cwd()===project?path.join(project,'output'):path.join(process.cwd(),'output/planet-world-vercel');
const included=new Set(['manifest.webmanifest','index.html','atlas.html','coast.html','legacy-coast.html','surface.html','solar.html','landing.css','landing.js','style.css','surface.css','solar.css','assets','coast','connected','archipelago']);
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const name of await readdir(project))if(included.has(name)||name.endsWith('.js'))await cp(path.join(project,name),path.join(out,name),{recursive:true});
console.log('Planet World static deployment assembled:',out);
