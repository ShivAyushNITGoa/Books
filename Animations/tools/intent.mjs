// V1 production intent is advisory. It is NOT the existing renderer project manifest.
import {validateAnswers,planWorkflow} from './workflow-planner.mjs';
import {backend,keys,strings,safeRelative} from './capabilities.mjs';
const overrideKeys=['contentType','dimension','visualStyle','pace','tone','presentation'];
const slug=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
function text(v,label){if(typeof v!=='string'||!v.trim()||v.length>4096)throw Error('Invalid '+label);}
export function validateIntent(value){
 keys(value,['schemaVersion','id','audience','goal','answers','assets','shots'],'intent');
 if(value.schemaVersion!==1||!slug(value.id))throw Error('Unsupported intent schema or invalid id');
 text(value.audience,'audience');text(value.goal,'goal');
 const answers=validateAnswers(value.answers),durationFrames=Math.round(answers.durationSeconds*30);
 const assets=value.assets===undefined?[]:value.assets;
 if(!Array.isArray(assets)||assets.length>10000)throw Error('Invalid intent assets');
 const assetIds=new Set();
 for(const a of assets){
  keys(a,['id','kind','path','rights','notes'],'asset');
  if(!slug(a.id)||assetIds.has(a.id))throw Error('Duplicate/invalid asset id');assetIds.add(a.id);
  if(!['voice','audio-mix','ambience','font','model','image','footage','music','sfx','data'].includes(a.kind)||!safeRelative(a.path)||!['cleared','pending'].includes(a.rights))throw Error('Invalid asset declaration');
  text(a.notes,'asset notes');
 }
 if(!Array.isArray(value.shots)||!value.shots.length||value.shots.length>1000)throw Error('Intent needs 1–1000 shots');
 let cursor=0;const shotIds=new Set(),shots=[];
 for(const s of value.shots){
  keys(s,['id','startFrame','endFrame','overrides','backend','assets','acceptance'],'shot');
  if(!slug(s.id)||shotIds.has(s.id))throw Error('Duplicate/invalid shot id');shotIds.add(s.id);
  if(!Number.isSafeInteger(s.startFrame)||!Number.isSafeInteger(s.endFrame)||s.startFrame!==cursor||s.endFrame<=s.startFrame||s.endFrame>durationFrames)throw Error('Shots must be contiguous integer frame intervals within intent duration');
  cursor=s.endFrame;
  const overrides=s.overrides===undefined?{}:s.overrides;keys(overrides,overrideKeys,'shot override');
  validateAnswers({...answers,...overrides});
  if(s.backend!==undefined)backend(s.backend);
  const refs=s.assets===undefined?[]:s.assets;strings(refs,'shot asset references',{empty:true});
  if(refs.some(id=>!assetIds.has(id)))throw Error('Shot references an unknown asset');
  strings(s.acceptance,'shot acceptance checks');
  shots.push({...structuredClone(s),overrides:structuredClone(overrides),assets:[...refs]});
 }
 if(cursor!==durationFrames)throw Error('Shots must cover the complete intent duration');
 return {...structuredClone(value),answers,assets:structuredClone(assets),shots};
}
export function resolveIntent(value){
 const intent=validateIntent(value),globalPlan=planWorkflow(intent.answers);
 const blockers=[...globalPlan.blockers],warnings=[...globalPlan.warnings];
 for(const a of intent.assets)if(a.rights!=='cleared')blockers.push('Asset rights pending: '+a.id);
 const shots=intent.shots.map(s=>{
  const answers={...intent.answers,...s.overrides};
  const recommendation=planWorkflow(answers).selections.primary;
  const selected=backend(s.backend??recommendation.id),failures=[];
  if(!selected.dimensions.includes(answers.dimension))failures.push('Requested dimension '+answers.dimension+' is unsupported by selected backend '+selected.id+'; no substitute was made');
  if(selected.status!=='available-with-authored-scene')failures.push('Selected backend needs implementation/adaptation/external work: '+selected.status);
  const limits=selected.limits,{frames,width,height}=globalPlan.delivery;
  if(limits){
   if(frames>limits.maxDurationFrames)failures.push('Full timeline exceeds selected backend duration limit');
   if([width,height].some(x=>x<limits.minSide||x>limits.maxSide||(limits.evenSides&&x%2)))failures.push('Delivery geometry exceeds selected backend limits');
  }
  if(intent.answers.previewAudio==='with-audio'&&intent.answers.narration==='none'&&!selected.previewAudio.includes('soundtrack'))failures.push('Selected backend has no implemented non-speech-only soundtrack preview');
  const needsAppearanceWork=selected.id==='dimensional-three'&&!['stylized','technical','minimal'].includes(answers.visualStyle);
  if(needsAppearanceWork)failures.push('Requested 3D appearance needs authored materials/line rendering and its own tests; default treatment must not be substituted silently');
  if(selected.id==='canvas-2d'&&!['minimal','technical'].includes(answers.visualStyle))failures.push('Requested 2D appearance is unsupported by the tested minimal/technical vector lane; no substitute was made');
  if(selected.id==='canvas-2d'&&answers.language!=='en')failures.push('Requested Canvas language/font/shaping is unsupported by the current English-only contract');
  for(const f of failures)blockers.push(s.id+': '+f);
  return {id:s.id,startFrame:s.startFrame,endFrame:s.endFrame,selections:{contentType:answers.contentType,dimension:answers.dimension,visualStyle:answers.visualStyle,pace:answers.pace,tone:answers.tone,presentation:answers.presentation},recommendation,selectedBackend:selected,selectionSource:s.backend?'explicit':'recommended',substituted:false,blockers:failures,assets:s.assets,acceptance:s.acceptance};
 });
 return {schemaVersion:1,kind:'resolved-production-intent',intent,delivery:globalPlan.delivery,audio:globalPlan.audio,shots,blockers,warnings,readiness:{contractValid:true,requiresAuthoredProject:true,canRenderAutomatically:false,productionApproved:false},limits:'Validation checks declarations, not asset existence/consent, installed dependencies, scene quality or runtime performance. No project generation, installation, service call, render or approval occurs.'};
}
