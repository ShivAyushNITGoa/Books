import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,rm,access,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const project=fileURLToPath(new URL('..',import.meta.url));
test('project builds the solo site without battle or online services from an isolated Vercel root',async()=>{
 const temp=await mkdtemp(path.join(tmpdir(),'planet-world-deploy-'));
 try{
  await cp(project,temp,{recursive:true,filter:source=>!/(?:^|\/)(?:output|tests)(?:\/|$)/.test(source)});
  await promisify(execFile)(process.execPath,['vercel-build.mjs'],{cwd:temp});
  for(const file of ['index.html','atlas.html','coast.html','legacy-coast.html','solar.html','manifest.webmanifest','service-worker.js','pwa.js','assets/icons/icon-192.png','assets/icons/icon-512.png','assets/preview/river.jpg','assets/vendor/three.module.js','assets/fonts/Inter.ttf','assets/earth/surface-8k.jpg','archipelago/preview.html','archipelago/preview.js','archipelago/world.js','archipelago/features.js','archipelago/buildings.js','archipelago/hamlet-layout.js','archipelago/journal.js','archipelago/trails.js','archipelago/themed-sites.js','archipelago/civic.js','archipelago/collision.js','archipelago/map-gestures.js','assets/preview/archipelago-editorial.jpg','archipelago/map.js','archipelago/main.js','archipelago/navigation.js','archipelago/storage.js','archipelago/terrain.js','archipelago/chunks.js','archipelago/docks.js','archipelago/editor.js'])await access(path.join(temp,'output',file));
  for(const privatePath of ['api','server','tests','vercel.json'])await assert.rejects(access(path.join(temp,'output',privatePath)));
  for(const removed of ['battle.html','battle','api','server','connected/multiplayer.js']){await assert.rejects(access(path.join(temp,removed)));await assert.rejects(access(path.join(temp,'output',removed)));}
  const atlas=await readFile(path.join(temp,'output','atlas.html'),'utf8');assert.match(atlas,/main\.js/);
 }finally{await rm(temp,{recursive:true,force:true});}
});

test('PWA shell includes all solo assets and excludes online API data',async()=>{
 const {readdir}=await import('node:fs/promises');
 const worker=await readFile(path.join(project,'service-worker.js'),'utf8');
 const files=JSON.parse(worker.match(/const FILES=(\[[\s\S]*?\]);/)[1]);
 const publicFiles=[];
 async function collect(dir,prefix=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
   const name=prefix+entry.name;if(entry.isDirectory())await collect(path.join(dir,entry.name),name+'/');
   else if(/\.(?:html|js|css|ttf|jpg|png|svg|webmanifest)$/.test(name)&&name!=='service-worker.js')publicFiles.push(name);
  }
 }
 for(const dir of ['assets','coast','connected','archipelago'])await collect(path.join(project,dir),dir+'/');
 for(const entry of await readdir(project,{withFileTypes:true}))if(entry.isFile()&&/\.(?:html|js|css|webmanifest)$/.test(entry.name)&&entry.name!=='service-worker.js')publicFiles.push(entry.name);
 assert.deepEqual(files.sort(),publicFiles.sort());assert.ok(files.every(f=>!f.startsWith('api/')&&!f.startsWith('server/')));
 const manifest=JSON.parse(await readFile(path.join(project,'manifest.webmanifest'),'utf8'));
 assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./index.html');
 assert.deepEqual(manifest.icons.map(i=>i.sizes),['192x192','512x512']);
 const config=JSON.parse(await readFile(path.join(project,'vercel.json'),'utf8'));assert.ok(config.headers.some(h=>h.source==='/service-worker.js'&&h.headers.some(x=>x.key==='Cache-Control'&&x.value.includes('no-cache'))));
});

// Importing the repository itself in Vercel must work without manually setting a
// nested Root Directory. Build a minimal copy just like that Git integration.
test('repository-root Vercel config builds the same standalone public site',async()=>{
 const root=fileURLToPath(new URL('../../../..',import.meta.url));
 const config=JSON.parse(await readFile(path.join(root,'vercel.json'),'utf8'));
 assert.equal(config.framework,null);assert.equal(config.installCommand,'');
 assert.equal(config.outputDirectory,'Animation/projects/planet-world/output');
 assert.ok(config.headers.some(h=>h.source==='/service-worker.js'&&h.headers.some(x=>x.key==='Cache-Control'&&x.value.includes('no-cache'))));
 const temp=await mkdtemp(path.join(tmpdir(),'planet-world-root-deploy-'));
 try{const destination=path.join(temp,'Animation/projects/planet-world');await cp(project,destination,{recursive:true,filter:source=>!/(?:^|\/)(?:output|tests)(?:\/|$)/.test(source)});await promisify(execFile)('sh',['-c',config.buildCommand],{cwd:temp});const out=path.join(temp,config.outputDirectory);
  for(const file of ['index.html','coast.html','service-worker.js','archipelago/main.js','archipelago/quest-solids.js','assets/vendor/three.module.js'])await access(path.join(out,file));
  const worker=await readFile(path.join(out,'service-worker.js'),'utf8');const files=JSON.parse(worker.match(/const FILES=(\[[\s\S]*?\]);/)[1]);for(const file of files)await access(path.join(out,file));
  for(const file of ['tests','vercel.json','serve.mjs'])await assert.rejects(access(path.join(out,file)));
 }finally{await rm(temp,{recursive:true,force:true});}
});
