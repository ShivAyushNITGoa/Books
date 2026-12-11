import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderAudioMode,parseRenderOptions,audioContract} from '../tools/render-options.mjs';
import {render} from '../tools/production.mjs';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
const aac={codec_name:'aac',sample_rate:'48000',channels:2};
test('preview choices never disable final mix or allow malformed flags',()=>{
 assert.equal(renderAudioMode(),'silent');
 for(const previewAudio of ['silent','narration','mix','soundtrack','master'])assert.equal(renderAudioMode({previewAudio}),previewAudio);
 assert.equal(renderAudioMode({final:true}),'mix');
 for(const previewAudio of ['narration','mix','soundtrack','ask',null])assert.throws(()=>renderAudioMode({final:true,previewAudio}));
 assert.deepEqual(parseRenderOptions(['--audio','narration','--overwrite']),{final:false,overwrite:true,previewAudio:'narration'});
 assert.deepEqual(parseRenderOptions(['--audio','master']),{final:false,overwrite:false,previewAudio:'master'});
 assert.deepEqual(audioContract('preview',{mode:'preview',audioMode:'master'},aac).failures,[]);
 assert.deepEqual(parseRenderOptions(['--final']),{final:true,overwrite:false,previewAudio:'silent'});
 for(const flags of [['--audio'],['--audio','ask'],['--audio','silent','--final'],['--final','--audio','mix'],['--overwrite','--overwrite'],['--unexpected']])assert.throws(()=>parseRenderOptions(flags));
});
test('QA requires audio exactly when selected, including legacy records',()=>{
 for(const audioMode of ['narration','mix','soundtrack','master']){
  assert.deepEqual(audioContract('preview',{mode:'preview',audioMode},aac).failures,[]);
  assert.ok(audioContract('preview',{mode:'preview',audioMode},undefined).failures.includes('Required audio missing'));
 }
 assert.deepEqual(audioContract('preview',{mode:'preview',audioMode:'silent'},undefined).failures,[]);
 assert.deepEqual(audioContract('preview',{mode:'preview'},undefined).failures,[]);
 assert.deepEqual(audioContract('final',{mode:'final'},aac).failures,[]);
 assert.ok(audioContract('preview',{mode:'preview',audioMode:'silent'},aac).failures.includes('Silent preview contains unexpected audio'));
});
test('QA rejects changed selection, wrong metadata mode and wrong stream specs',()=>{
 assert.ok(audioContract('preview',{mode:'preview',audioMode:'silent'},undefined,{expectedAudio:'narration'}).failures.length);
 assert.ok(audioContract('final',{mode:'preview',audioMode:'mix'},aac).failures.includes('Render record mode mismatch'));
 assert.ok(audioContract('final',{mode:'final',audioMode:'silent'},undefined).failures.includes('Final render must use full mix'));
 assert.ok(audioContract('preview',{mode:'preview',audioMode:'typo'},aac).failures.includes('Invalid recorded audio mode'));
 for(const stream of [{...aac,channels:1},{...aac,sample_rate:'44100'},{...aac,codec_name:'mp3'}])assert.ok(audioContract('preview',{mode:'preview',audioMode:'mix'},stream).failures.includes('Audio specification mismatch'));
 assert.throws(()=>audioContract('preview',{mode:'preview'},undefined,{expectedAudio:'ask'}));
});
test('audio preview preflight rejects missing or estimated words without launching browser',async()=>{
 const dir=await fs.mkdtemp(path.join(ROOT,'examples','preview-preflight-test-'));const p=schema();
 try{
  await fs.writeFile(path.join(dir,'script.json'),'["Fixture"]');
  await assert.rejects(render(dir,p,{previewAudio:'narration'}),/real voice path/);
  const selected={...p,voice:'fixture.wav',words:'words.json'};
  await fs.writeFile(path.join(dir,'fixture.wav'),'Not real audio: validation fails before codec/browser use.');
  await fs.writeFile(path.join(dir,'words.json'),'[{"w":"Fixture","s":0,"e":1,"estimated":true}]');
  await assert.rejects(render(dir,selected,{previewAudio:'mix'}),/Estimated timings/);
  await assert.rejects(fs.stat(path.join(dir,'output')),/ENOENT/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('final gate remains required even after audio preview option is added',async()=>{
 const dir=await fs.mkdtemp(path.join(ROOT,'examples','final-preflight-test-'));
 try{await assert.rejects(render(dir,schema(),{final:true}),/Missing or stale approval: topic/);}
 finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('root CLI rejects missing audio mode before rendering',()=>{
 const cwd=fileURLToPath(new URL('..',import.meta.url));
 const r=spawnSync(process.execPath,['tools/animations.mjs','render','examples/dimensional-demo','--audio'],{cwd,encoding:'utf8'});
 assert.equal(r.status,1);assert.match(r.stderr,/--audio requires/);
});
