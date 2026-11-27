// Copy only the playable project and its locally licensed runtime assets.
import {cp,mkdir,rm} from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),out=path.join(root,'output/planet-world-vercel');
await rm(out,{recursive:true,force:true});
await mkdir(path.join(out,'projects'),{recursive:true});
await cp('projects/planet-world',path.join(out,'projects/planet-world'),{recursive:true,filter:source=>!/(?:^|\/)(?:tests|server)(?:\/|$)/.test(source)&&!/(?:serve|vercel-build)\.mjs$/.test(source)});
await mkdir(path.join(out,'engine/fonts'),{recursive:true});await cp('engine/vendor',path.join(out,'engine/vendor'),{recursive:true});
for(const name of ['Inter.ttf','Inter-OFL.txt'])await cp(`engine/fonts/${name}`,path.join(out,'engine/fonts',name));
await mkdir(path.join(out,'projects/carrington-event/assets'),{recursive:true});await cp('projects/carrington-event/assets/earth',path.join(out,'projects/carrington-event/assets/earth'),{recursive:true});
console.log('Planet World static deployment assembled:',out);
