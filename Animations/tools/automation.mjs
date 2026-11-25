// Explicit provider-neutral workflow orchestration; never a shell/task executor.
import fs from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import {ROOT} from './server.mjs';
import {resolveIntent} from './intent.mjs';
import {draftPlan,migrateIntent} from './migrate-intent.mjs';
import {loadProject,fingerprint,requireApprovals,voiceEvidence,hash} from './projects.mjs';
import {agentContext} from './agent-context.mjs';
import {parseRenderOptions,renderAudioMode} from './render-options.mjs';

const CLI=['node','Animations/tools/animations.mjs'];
export function automationDescription(){
 return {schemaVersion:1,kind:'animation-automation-skill',skill:'Animations/skills/animation-automation/SKILL.md',
  commands:{plan:'automate plan <intent.json>',draft:'automate draft <intent.json> --draft',status:'automate status <project-folder>',preview:'automate run <project-folder> --preview --audio silent|narration|mix|soundtrack [--overwrite]',final:'automate run <project-folder> --final [--overwrite]'},
  paths:'CLI project folders are relative to Animations/; intent paths relative to the current working directory.',
  automatic:['validate project','inspect every frame and sampled seek determinism','render using existing strict backend','full decode/spec/audio QA','record local run evidence'],
  agentTasks:['clarify independent creative and audio choices','write/fact-check script','author scene, camera, actions and storyboard','obtain authorized real narration and corrected measured words','review visuals, sound, facts and rights'],
  never:['execute commands embedded in input JSON','install dependencies or download models/media','call providers or infer voice consent','create human approvals','declare a draft an authored film','skip stale checks based on a previous run'],
  provider:null,productionApproved:false};
}
export function automationPlan(value){
 const resolved=resolveIntent(value),folder='projects/'+resolved.intent.id;
 let draft;
 try{const p=draftPlan(value,{draft:true});draft={supported:true,style:p.config.style,command:[...CLI,'automate','draft','<intent.json>','--draft'],pending:p.pending};}
 catch(e){draft={supported:false,reason:e.message,command:null};}
 const audio=resolved.intent.answers.previewAudio;
 return {schemaVersion:1,kind:'animation-automation-plan',id:resolved.intent.id,project:folder,
  requirements:resolved.intent,resolution:resolved,draft,
  tasks:[
   {id:'clarify',owner:'agent-and-user',action:'Resolve blockers, factual sources, independent creative choices, rights and per-request preview audio; never silently substitute a backend.'},
   {id:'scaffold',owner:'local-cli',action:'Create an exclusive unapproved draft only if supported and explicitly requested.',command:draft.command},
   {id:'author',owner:'agent',action:'Write actual script, storyboard, visual bible, cast, reusable sets and absolute-time scene content. Draft placeholders are not authored output.'},
   {id:'audio',owner:'authorized-tools-and-human',action:'Follow resolution.audio. Supplied VO/master/stems and script-only generation differ; no provider/model acquisition or TTS execution is performed here.'},
   {id:'preview',owner:'local-cli',action:audio==='ask'?'Ask preview audio preference before choosing --audio.':audio==='with-audio'?'Choose narration, mix or soundtrack from actual authorized configured audio; never replace requested sound with silence.':'Silent visual feedback requested; final narration remains separate.',command:[...CLI,'automate','run',folder,'--preview','--audio',audio==='silent'?'silent':'<confirmed-audio-mode>']},
   {id:'review',owner:'human',action:'Watch/listen and approve exact evidence in the nine ordered gates; no automatic approval.'},
   {id:'final',owner:'local-cli-after-approval',action:'Recheck fresh approvals through build; inspect, render full mix and QA. Delivery still requires human review.',command:[...CLI,'automate','run',folder,'--final']}
  ],execution:'Read-only plan; command arrays are suggestions, never executed from input.',canRenderAutomatically:false,productionApproved:false};
}
export function parseAutomationOptions(args){
 const seen=new Set();let preview=false;
 const renderArgs=[];
 for(let i=0;i<args.length;i++){
  const flag=args[i];
  if(!['--preview','--final','--audio','--overwrite'].includes(flag)||seen.has(flag))throw Error('Unknown or repeated automation option: '+flag);
  seen.add(flag);
  if(flag==='--preview')preview=true;
  else{renderArgs.push(flag);if(flag==='--audio')renderArgs.push(args[++i]);}
 }
 const options=parseRenderOptions(renderArgs);
 if(preview===options.final)throw Error('Choose exactly one of --preview or --final');
 if(preview&&!seen.has('--audio'))throw Error('Preview audio is per request: supply --audio silent, narration, mix or soundtrack');
 return options;
}
export async function automationStatus(folder){
 const context=await agentContext(folder),{dir,config}=await loadProject(folder);
 const blockers=[];
 try{await requireApprovals(dir,config,'build');}catch(e){blockers.push(e.message);}
 try{await voiceEvidence(dir,config);}catch(e){blockers.push(e.message);}
 return {schemaVersion:1,kind:'animation-automation-status',project:context.project,
  finalPreflightBlockers:blockers,finalPreflightPassed:blockers.length===0,
  nextAction:blockers.length?'Resolve actual voice/word evidence and ordered human gates; previews remain explicit per request.':'Final preflight passed; actual audio decode, all-frame inspection, rendering and QA still need execution.',
  execution:'Read-only; gate evidence and word text validated, audio NOT decoded; no rendering or approval.',productionApproved:false};
}
// Create only direct, real directories. Reject pre-existing symlink report/output paths.
async function realDirectory(parent,name){
 const dir=path.join(parent,name);
 try{await fs.mkdir(dir);}catch(e){if(e.code!=='EEXIST')throw e;}
 const stat=await fs.lstat(dir);
 if(!stat.isDirectory()||stat.isSymbolicLink()||await fs.realpath(dir)!==path.join(await fs.realpath(parent),name))throw Error('Automation requires a real directory: '+name);
 return dir;
}
async function regularOrAbsent(file){
 try{const s=await fs.lstat(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Automation refuses a non-regular output/report: '+path.basename(file));}catch(e){if(e.code!=='ENOENT')throw e;}
}
export async function executeAutomation(folder,options,{production}={}){
 // Validate API calls as strictly as CLI input before opening output or importing browser dependencies.
 if(!options||Object.keys(options).some(k=>!['final','overwrite','previewAudio'].includes(k))||typeof options.final!=='boolean'||typeof options.overwrite!=='boolean')throw Error('Invalid automation run options');
 const audioMode=renderAudioMode(options),mode=options.final?'final':'preview';
 if(!options.final&&!Object.hasOwn(options,'previewAudio'))throw Error('Explicit preview audio is required');
 const {dir,config}=await loadProject(folder);
 const review=await realDirectory(dir,'review'),reports=await realDirectory(review,'automation');
 const lock=path.join(reports,'run.lock');
 try{await fs.mkdir(lock);}catch(e){if(e.code==='EEXIST')throw Error('Automation already locked; verify no run is active before removing review/automation/run.lock');throw e;}
 const report={schemaVersion:1,kind:'animation-automation-run',id:randomUUID(),project:path.relative(ROOT,dir).split(path.sep).join('/'),mode,audioMode,
  startedAt:new Date().toISOString(),status:'running',passed:false,stages:[],productionApproved:false,
  limits:'Technical execution only. No authorship, factual/rights/voice consent, listening, visual acceptance, human approval or delivery inferred. Runs every stage again; never resumes by trusting stale evidence.'};
 const reportFile=path.join(reports,report.id+'.json');
 report.report=path.relative(dir,reportFile).split(path.sep).join('/');
 async function save(){
  // UUID owned scratch path, exclusive write and rename; no user-selectable report target.
  const tmp=path.join(reports,'.'+report.id+'-'+randomUUID()+'.tmp');
  try{await fs.writeFile(tmp,JSON.stringify(report,null,2)+'\n',{flag:'wx'});await fs.rename(tmp,reportFile);}finally{await fs.rm(tmp,{force:true});}
 }
 async function stage(id,fn){
  const row={id,status:'running',startedAt:new Date().toISOString()};report.stages.push(row);await save();
  try{row.result=await fn();row.status='passed';}
  catch(e){row.status='failed';row.error=e.message;throw e;}
  finally{row.finishedAt=new Date().toISOString();await save();}
 }
 try{
  await stage('preflight',async()=>{
   // files() inside fingerprint rejects source symlinks before executing scene code.
   report.sourceFingerprint=await fingerprint(dir,config);
   const output=await realDirectory(dir,'output');
   for(const file of [path.join(output,mode+'.mp4'),path.join(output,mode+'.render.json'),path.join(review,'qa.json')])await regularOrAbsent(file);
   if(!options.overwrite){try{await fs.lstat(path.join(output,mode+'.mp4'));throw Error('Output exists; use --overwrite explicitly');}catch(e){if(e.code!=='ENOENT')throw e;}}
   if(options.final)await requireApprovals(dir,config,'build');
   if(['narration','mix'].includes(audioMode))await voiceEvidence(dir,config);
   return {projectValid:true,finalApprovalsChecked:options.final,wordContractChecked:['narration','mix'].includes(audioMode),audioDecoded:false};
  });
  await stage('inspect',async()=>{
   production??=await import('./production.mjs');
   const r=await production.inspectProject(dir,config,{all:true});
   if(r.passed!==true||r.scope!=='all-frames'||r.frames?.length!==config.durationFrames||r.deterministic!==true||r.pixelDeterministic!==true)throw Error('Inspection did not pass complete all-frame/seek checks');
   if(report.sourceFingerprint!==await fingerprint(dir,config))throw Error('Sources changed during automation inspection');
   return {passed:true,scope:r.scope,frames:r.frames.length,deterministic:r.deterministic,pixelDeterministic:r.pixelDeterministic};
  });
  await stage('render',async()=>{
   const r=await production.render(dir,config,options);
   if(r.passed!==true||r.fingerprint!==report.sourceFingerprint||r.mode!==mode||r.audioMode!==audioMode||r.frames!==config.durationFrames||r.video!=='output/'+mode+'.mp4')throw Error('Render result failed or differs from automation request/source');
   report.video=r.video;report.videoHash=r.videoHash;
   return {passed:true,video:r.video,videoHash:r.videoHash,frames:r.frames,audioMode:r.audioMode};
  });
  await stage('qa',async()=>{
   const r=await production.qa(dir,config,{mode,expectedAudio:audioMode});
   if(r.passed!==true||r.fingerprint!==report.sourceFingerprint||r.videoHash!==report.videoHash||r.mode!==mode||r.audioMode!==audioMode||r.decodedFrames!==config.durationFrames)throw Error('QA failed or differs from current run');
   if(report.sourceFingerprint!==await fingerprint(dir,config))throw Error('Sources changed during automation QA');
   // Independently bind successful journal to the actual artifact, not merely return values.
   if(hash(await fs.readFile(path.join(dir,'output',mode+'.mp4')))!==report.videoHash)throw Error('Artifact changed during automation QA');
   return {passed:true,decodedFrames:r.decodedFrames,warnings:r.warnings};
  });
  report.passed=true;report.status='passed';
 }catch(e){report.status='failed';report.error=e.message;}
 finally{report.finishedAt=new Date().toISOString();try{await save();}finally{await fs.rmdir(lock);}}
 if(!report.passed){const e=Error(report.error);e.report=report;throw e;}
 return report;
}
export async function runAutomation(args){
 const [command,subject,...rest]=args;
 if(command===undefined||command==='describe'){
  if(subject!==undefined)throw Error('Use automate describe');return automationDescription();
 }
 if(command==='plan'||command==='draft'){
  if(!subject||(command==='plan'?rest.length!==0:rest.length!==1||rest[0]!=='--draft'))throw Error('Use automate plan <intent.json> or automate draft <intent.json> --draft');
  const intent=JSON.parse(await fs.readFile(subject,'utf8'));
  if(command==='plan')return automationPlan(intent);
  const result=await migrateIntent(intent,{draft:true});
  return {schemaVersion:1,kind:'animation-automation-draft',directory:result.directory,plan:automationPlan(intent),approvalsCreated:false,productionApproved:false};
 }
 if(command==='status'){
  if(!subject||rest.length)throw Error('Use automate status <project-folder>');return automationStatus(subject);
 }
 if(command==='run'){
  if(!subject)throw Error('Use automate run <project-folder> --preview --audio <mode> or --final');
  return executeAutomation(subject,parseAutomationOptions(rest));
 }
 throw Error('Unknown automation command; use automate describe');
}
