import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,rm,access,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const project=fileURLToPath(new URL('..',import.meta.url));
test('project builds and bundles the API from an isolated Vercel root',async()=>{
 const temp=await mkdtemp(path.join(tmpdir(),'planet-world-deploy-'));
 try{
  await cp(project,temp,{recursive:true,filter:source=>!/(?:^|\/)(?:output|tests)(?:\/|$)/.test(source)});
  await promisify(execFile)(process.execPath,['vercel-build.mjs'],{cwd:temp});
  for(const file of ['index.html','atlas.html','coast.html','solar.html','assets/preview/river.jpg','assets/vendor/three.module.js','assets/fonts/Inter.ttf','assets/earth/surface-8k.jpg','connected/multiplayer.js'])await access(path.join(temp,'output',file));
  for(const privatePath of ['api','server','tests','vercel.json'])await assert.rejects(access(path.join(temp,'output',privatePath)));
  const oldUrl=process.env.UPSTASH_REDIS_REST_URL,oldToken=process.env.UPSTASH_REDIS_REST_TOKEN;delete process.env.UPSTASH_REDIS_REST_URL;delete process.env.UPSTASH_REDIS_REST_TOKEN;
  let api;try{api=await import(new URL(`file://${path.join(temp,'api/world.js')}`));}finally{if(oldUrl!==undefined)process.env.UPSTASH_REDIS_REST_URL=oldUrl;if(oldToken!==undefined)process.env.UPSTASH_REDIS_REST_TOKEN=oldToken;}
  const res={setHeader(){},end(body){this.body=JSON.parse(body)}};
  await api.default({method:'POST'},res);assert.equal(res.statusCode,503);assert.match(res.body.error,/not configured/i);
  const atlas=await readFile(path.join(temp,'output','atlas.html'),'utf8');assert.match(atlas,/main\.js/);
 }finally{await rm(temp,{recursive:true,force:true});}
});
