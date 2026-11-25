// Explicit source-only draft creation. No narration/asset import, render or approval.
import fs from 'node:fs/promises';
import path from 'node:path';
import {constants} from 'node:fs';
import {ROOT} from './server.mjs';
import {resolveIntent} from './intent.mjs';
import {schema,validateProject} from './contracts.mjs';

export function draftPlan(value,{draft=false}={}){
 if(draft!==true)throw Error('Intent migration requires explicit --draft; placeholders are not authored content');
 const resolved=resolveIntent(value),unsupported=[];
 for(const shot of resolved.shots){
  if(shot.selectedBackend.id!=='dimensional-three'||shot.selections.dimension!=='3d')unsupported.push(shot.id+': only the existing dimensional-three / 3d draft lane is implemented');
  if(shot.selections.visualStyle!=='stylized')unsupported.push(shot.id+': requested appearance needs authoring; draft template supports only stylized volume');
 }
 const {intent,delivery}=resolved;
 if(intent.answers.language!=='en')unsupported.push('Draft typography currently supports English only; requested language/font/shaping must be authored first');
 const config={...schema(),id:intent.id,width:delivery.width,height:delivery.height,durationFrames:delivery.frames,shots:intent.shots.map(s=>({id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,allowStill:false}))};
 try{validateProject(config);}catch(e){unsupported.push(e.message);}
 if(unsupported.length)throw Error('Intent cannot be migrated without substitution:\n'+unsupported.join('\n'));
 return {schemaVersion:1,kind:'intent-draft-migration',config,intent,resolution:resolved,
  pending:['Write and fact-check the script; script.json is deliberately empty','Replace demonstration actor motion/camera/set with authored content for every shot','Implement and review the requested tone, pacing and presentation; these are retained as requirements, not generated','Review language/font/voice support, assets/rights and all shot acceptance criteria','Choose preview audio for this request; assign real voice and measured words if narration is needed','Run inspection, render/QA and all fresh ordered human approval gates'],
  approvalsCreated:false,assetsCopied:false,productionApproved:false};
}
export function draftFilm(config){
 const shots=config.shots.map(s=>({id:s.id,start:s.startFrame/config.fps,end:s.endFrame/config.fps}));
 return `// DRAFT PLACEHOLDERS ONLY. Replace motion, camera, set and acting per storyboard.
// Intent choices/acceptance criteria remain in production-intent.json. No creative approval implied.
import {THREE,run} from 'engine/core.js';
import {makeStage} from 'engine/stage.js';
import {Actor} from '/engine/dimensional/actor.js';
import {heroSet,withLook} from './sets.js';
const stage=makeStage({mood:withLook('day','indoor'),fov:48});
heroSet(stage.scene,{title:'DRAFT',seed:7});
const duration=${config.durationFrames/config.fps};
const lead=new Actor(stage.scene,{id:'draft-actor',color:0x2f9e9a,hair:0x513a29,scale:.55,facing:0,route:[[0,-.4,-1.3,0],[duration,.4,-1.3,0]],actions:[]});
const point=new THREE.Vector3();
const intervals=${JSON.stringify(shots)};
run({shots:intervals.map(s=>({...s,stage,type:'twoshot',marks:{lead:{get:()=>lead.head.getWorldPosition(point),R:.48*.55,hero:true,w:[.03,.9]}},update(t){
 lead.update(t);stage.camera.position.set(0,1.7,4.8);stage.camera.lookAt(0,1.25,-1.4);stage.frame();
}})),captions:[[0,'DRAFT - content not authored']],music:{on:false}});
`;
}
export async function migrateIntent(value,options={}){
 const plan=draftPlan(value,options),parent=path.join(ROOT,'projects');
 await fs.mkdir(parent,{recursive:true});
 // Do not redirect creation through a symlinked projects mount.
 if((await fs.lstat(parent)).isSymbolicLink()||await fs.realpath(parent)!==path.join(await fs.realpath(ROOT),'projects'))throw Error('Projects directory must be a real toolkit directory');
 const dir=path.join(parent,plan.config.id);
 await fs.mkdir(dir); // exclusive ownership; EEXIST refuses files, directories and symlinks
 try{
  for(const name of ['index.html','sets.js'])await fs.copyFile(path.join(ROOT,'templates/dimensional',name),path.join(dir,name),constants.COPYFILE_EXCL);
  const contents={
   'project.json':JSON.stringify(plan.config,null,2)+'\n',
   'production-intent.json':JSON.stringify(plan.intent,null,2)+'\n',
   'migration.json':JSON.stringify(plan,null,2)+'\n',
   'film.js':draftFilm(plan.config),
   'script.json':'[]\n',
   'topic.md':'# Draft topic\n\n'+plan.intent.goal+'\n\nAudience: '+plan.intent.audience+'\n\nUnapproved; fact/rights review pending.\n',
   'visual-bible.md':'# Draft visual requirements\n\n'+JSON.stringify(plan.intent.answers,null,2)+'\n\nOnly stylized volumetric draft placeholders are supplied. Implement tone, presentation, pacing, camera and scene requirements deliberately before approval.\n',
   'cast.json':JSON.stringify([{id:'draft-actor',status:'demonstration placeholder; replace with authored cast'}],null,2)+'\n',
   'storyboard.json':JSON.stringify(plan.intent.shots.map(s=>({...s,status:'UNAUTHORED DRAFT',acceptancePassed:false})),null,2)+'\n',
   'MIGRATION.md':'# Unapproved draft scaffold\n\n'+plan.pending.map(s=>'- '+s).join('\n')+'\n\nNo assets, voice, estimated word files, QA evidence or approvals were imported. No requested content, tone, presentation or language support is certified by the demonstration scene. A plan is not a finished film.\n'
  };
  for(const [name,data] of Object.entries(contents))await fs.writeFile(path.join(dir,name),data,{flag:'wx'});
  return {directory:path.relative(ROOT,dir).split(path.sep).join('/'),...plan};
 }catch(e){await fs.rm(dir,{recursive:true,force:true});throw e;}
}
