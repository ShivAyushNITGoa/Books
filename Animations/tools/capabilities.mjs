// Explicit backend declarations, not installation detection or runtime certification.
import fs from 'node:fs';
const statuses=['available-with-authored-scene','manual-adaptation-required','proposed-integration','external-workflow'];
const dimensions=['2d','2.5d','3d','hybrid','live-action'];
export function object(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
export function keys(value,allowed,label){
 if(!object(value))throw Error(label+' must be an object');
 for(const k of Object.keys(value))if(!allowed.includes(k))throw Error('Unknown '+label+' field: '+k);
}
export function strings(value,label,{empty=false}={}){
 if(!Array.isArray(value)||(!empty&&!value.length)||value.some(v=>typeof v!=='string'||!v.trim()||v.length>4096)||new Set(value).size!==value.length)throw Error('Invalid '+label);
}
export function safeRelative(value){return typeof value==='string'&&value.length>0&&value.length<=1024&&!/[\\\0:?#%]/.test(value)&&!value.startsWith('/')&&value.split('/').every(p=>p&&!p.startsWith('.'));}
export function validateCapabilities(value){
 keys(value,['schemaVersion','backends'],'capability registry');
 if(value.schemaVersion!==1||!Array.isArray(value.backends)||!value.backends.length)throw Error('Unsupported capability registry');
 const ids=new Set();
 for(const b of value.backends){
  keys(b,['id','label','status','dimensions','timebaseFPS','limits','previewAudio','dependencies','evidence','limitations'],'backend');
  if(typeof b.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(b.id)||ids.has(b.id))throw Error('Duplicate/invalid backend id');ids.add(b.id);
  if(typeof b.label!=='string'||!b.label.trim()||!statuses.includes(b.status)||b.timebaseFPS!==30)throw Error('Invalid backend declaration: '+b.id);
  strings(b.dimensions,'dimensions');if(b.dimensions.some(d=>!dimensions.includes(d)))throw Error('Invalid backend dimension');
  for(const key of ['previewAudio','dependencies','evidence'])strings(b[key],key,{empty:true});
  strings(b.limitations,'limitations');
  if(b.previewAudio.some(a=>!['silent','narration','mix','soundtrack'].includes(a))||b.evidence.some(p=>!safeRelative(p)))throw Error('Invalid backend audio/evidence declaration');
  if(b.limits!==null){
   keys(b.limits,['maxDurationFrames','minSide','maxSide','evenSides'],'backend limits');
   if(!Number.isSafeInteger(b.limits.maxDurationFrames)||b.limits.maxDurationFrames<1||!Number.isSafeInteger(b.limits.minSide)||!Number.isSafeInteger(b.limits.maxSide)||b.limits.minSide<1||b.limits.maxSide<b.limits.minSide||typeof b.limits.evenSides!=='boolean')throw Error('Invalid backend limits');
  }
  if(b.status==='available-with-authored-scene'&&(!b.evidence.length||!b.dependencies.length||!b.limits))throw Error('Available backend requires evidence, dependencies and limits');
  if(b.status!=='available-with-authored-scene'&&b.previewAudio.length)throw Error('Unimplemented backend cannot claim root preview modes');
 }
 return structuredClone(value);
}
const declared=validateCapabilities(JSON.parse(fs.readFileSync(new URL('../capabilities/backends.json',import.meta.url),'utf8')));
export function capabilities(){return structuredClone(declared);}
export function backend(id){const b=declared.backends.find(b=>b.id===id);if(!b)throw Error('Unknown backend: '+id);return structuredClone(b);}
