import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT} from '../tools/server.mjs';
import {schema} from '../tools/contracts.mjs';
import {fingerprint,approve,requireApprovals,voiceEvidence} from '../tools/projects.mjs';
test('ordered approvals bind evidence/source hashes and invalidate downstream',async()=>{
 const dir=await fs.mkdtemp(path.join(ROOT,'examples','gate-test-')),p=schema();
 try{
  await fs.writeFile(path.join(dir,'topic.md'),'topic');await fs.writeFile(path.join(dir,'script.json'),'["Hello world"]');await fs.writeFile(path.join(dir,'evidence.md'),'Human inspected topic and script.');
  await assert.rejects(()=>approve(dir,p,'script','A','evidence.md'),/topic/);
  await assert.rejects(()=>approve(dir,p,'topic','','evidence.md'));
  await approve(dir,p,'topic','Reviewer','evidence.md');await requireApprovals(dir,p,'topic');
  await approve(dir,p,'script','Reviewer','evidence.md');await requireApprovals(dir,p,'script');
  const hash=await fingerprint(dir,p,'topic');await fs.mkdir(path.join(dir,'output'));await fs.writeFile(path.join(dir,'output','scratch'),'generated');assert.equal(await fingerprint(dir,p,'topic'),hash);
  await fs.writeFile(path.join(dir,'evidence.md'),'Changed evidence');await assert.rejects(()=>requireApprovals(dir,p,'topic'),/Changed approval evidence/);
  await fs.writeFile(path.join(dir,'evidence.md'),'Human inspected topic and script.');await fs.writeFile(path.join(dir,'topic.md'),'new topic');await assert.rejects(()=>requireApprovals(dir,p,'topic'),/stale/);
  await approve(dir,p,'topic','Reviewer','evidence.md');await assert.rejects(()=>requireApprovals(dir,p,'script'),/script/);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('voice gate rejects estimated, mismatching or absent words',async()=>{
 const dir=await fs.mkdtemp(path.join(ROOT,'examples','voice-test-')),p={...schema(),voice:'voice.wav',words:'words.json'};
 try{
  await fs.writeFile(path.join(dir,'voice.wav'),'not actually audio: contract check only');await fs.writeFile(path.join(dir,'script.json'),'["Hello world"]');
  await fs.writeFile(path.join(dir,'words.json'),'[{"w":"Hello","s":0,"e":1,"estimated":true}]');await assert.rejects(()=>voiceEvidence(dir,p));
  await fs.writeFile(path.join(dir,'words.json'),'[{"w":"Wrong","s":0,"e":1}]');await assert.rejects(()=>voiceEvidence(dir,p),/match/);
  await fs.writeFile(path.join(dir,'words.json'),'[{"w":"Hello","s":0,"e":1},{"w":"world","s":1,"e":2}]');assert.equal((await voiceEvidence(dir,p)).words.length,2);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
