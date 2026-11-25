import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {ROOT,resolveInside} from './server.mjs';
import {validateProject,validateWords,GATES} from './contracts.mjs';
export const json=async f=>JSON.parse(await fs.readFile(f,'utf8'));
export const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
export async function loadProject(name){
 if(!name)throw Error('Supply a project folder');
 const dir=await resolveInside(ROOT,name);
 if(!['projects','examples'].some(k=>dir.startsWith(path.join(ROOT,k)+path.sep)))throw Error('Project must be inside projects/ or examples/');
 return {dir,config:validateProject(await json(path.join(dir,'project.json')))};
}
export async function files(dir,prefix=''){
 const out=[];
 for(const d of (await fs.readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  if(['node_modules','.git','.venv','__pycache__','output','review','.approvals.json'].includes(d.name))continue;
  if(d.isSymbolicLink())throw Error('Symlink not permitted in project or engine: '+d.name);
  const rel=prefix+d.name;if(d.isDirectory())out.push(...await files(path.join(dir,d.name),rel+'/'));else out.push(rel);
 }
 return out;
}
export async function fingerprint(dir,config,gate='build'){
 const scopes={topic:['topic.md'],script:['topic.md','script.json'],'visual-bible':['visual-bible.md','cast.json'],storyboard:['storyboard.json','script.json','visual-bible.md','project.json'],voice:['script.json',config.voice,config.words]};
 const selected=scopes[gate]||await files(dir);const items=[];
 for(const rel of selected){if(!rel)throw Error('Missing voice/words assignment');const file=await resolveInside(dir,rel);items.push([rel,hash(await fs.readFile(file))]);}
 if(['look','preview','build','delivery'].includes(gate)){
  for(const base of ['engine','studio/engine/src','studio/engine/audio','assets','capabilities','tools'])for(const rel of await files(path.join(ROOT,base)))items.push([base+'/'+rel,hash(await fs.readFile(path.join(ROOT,base,rel)))]);
  for(const lock of ['package-lock.json','requirements.txt'])items.push([lock,hash(await fs.readFile(path.join(ROOT,lock)))]);
 }
 return hash(JSON.stringify(items));
}
export async function voiceEvidence(dir,p){
 if(!p.voice||!p.words)throw Error('Audio rendering requires a real voice path and measured word times');
 const vf=await resolveInside(dir,p.voice);if(!(await fs.stat(vf)).size)throw Error('Voice is empty');
 const words=validateWords(await json(await resolveInside(dir,p.words)),p.durationFrames/p.fps);
 const script=await json(path.join(dir,'script.json'));if(!Array.isArray(script)||script.some(s=>typeof s!=='string'))throw Error('Script must be an array of sentences');
 const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 if(script.join(' ').split(/\s+/).filter(Boolean).map(normalize).join('|')!==words.map(w=>normalize(w.w)).join('|'))throw Error('Word text does not match approved script');
 return {file:vf,words};
}
export async function readApprovals(dir){try{return await json(path.join(dir,'.approvals.json'));}catch(e){if(e.code==='ENOENT')return {};throw e;}}
export async function requireApprovals(dir,p,through='build'){
 const state=await readApprovals(dir),index=GATES.indexOf(through);if(index<0)throw Error('Unknown gate');
 for(const gate of GATES.slice(0,index+1)){
  const row=state[gate];if(!row||!row.reviewer||row.fingerprint!==await fingerprint(dir,p,gate))throw Error('Missing or stale approval: '+gate);
  const evidence=await resolveInside(dir,row.evidence);if(hash(await fs.readFile(evidence))!==row.evidenceHash)throw Error('Changed approval evidence: '+gate);
 }
 return state;
}
export async function approve(dir,p,gate,reviewer,evidence){
 const i=GATES.indexOf(gate);if(i<0||!reviewer?.trim()||!evidence)throw Error('approve requires a known gate, --reviewer and --evidence');
 if(i)await requireApprovals(dir,p,GATES[i-1]);
 if(gate==='voice')await voiceEvidence(dir,p);
 if(gate==='delivery'){
  const qa=await json(path.join(dir,'review/qa.json'));
  if(!qa.passed||qa.mode!=='final'||qa.fingerprint!==await fingerprint(dir,p)||qa.videoHash!==hash(await fs.readFile(await resolveInside(dir,qa.video))))throw Error('Fresh passing final QA required');
 }
 const file=await resolveInside(dir,evidence),bytes=await fs.readFile(file);if(!bytes.length)throw Error('Empty review evidence');
 const state=await readApprovals(dir);state[gate]={reviewer:reviewer.trim(),at:new Date().toISOString(),evidence,evidenceHash:hash(bytes),fingerprint:await fingerprint(dir,p,gate)};
 for(const later of GATES.slice(i+1))delete state[later];
 await fs.writeFile(path.join(dir,'.approvals.json'),JSON.stringify(state,null,2)+'\n');return state[gate];
}
