export const GATES=['topic','script','visual-bible','look','storyboard','preview','voice','build','delivery'];
const fail=m=>{throw new Error(m);};
export function validateProject(p){
 if(!p||p.schemaVersion!==1)fail('Unsupported project schema');
 if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(p.id))fail('Invalid project id');
 if(!['dimensional','studio','canvas-2d'].includes(p.style))fail('Unknown style');
 for(const k of ['fps','width','height','durationFrames'])if(!Number.isSafeInteger(p[k])||p[k]<=0)fail('Invalid '+k);
 if(p.fps!==30)fail('Canonical timebase is 30 fps; normalize references explicitly');
 if(p.width%2||p.height%2||p.width<160||p.height<160||p.width>3840||p.height>3840)fail('Invalid output dimensions');
 if(p.style==='studio'&&(p.width!==1080||p.height!==1920))fail('Studio runtime requires 1080x1920');
 if(p.durationFrames>30*600)fail('Projects are limited to 10 minutes');
 if(!Array.isArray(p.shots)||!p.shots.length)fail('Shots required');
 const ids=new Set();let cursor=0;
 for(const s of p.shots){
  if(typeof s.id!=='string'||!s.id.trim()||ids.has(s.id))fail('Shot ids must be unique');ids.add(s.id);
  if(s.startFrame!==cursor||!Number.isSafeInteger(s.endFrame)||s.endFrame<=cursor)fail('Shot gap, overlap or invalid interval');
  cursor=s.endFrame;
 }
 if(cursor!==p.durationFrames)fail('Shots must cover the entire project');
 for(const k of ['voice','words'])if(p[k]!=null&&(typeof p[k]!=='string'||!p[k].trim()||p[k].includes('\\')||p[k].startsWith('/')||p[k].split('/').some(s=>s==='..'||s.startsWith('.'))))fail('Unsafe '+k+' path');
 return p;
}
export function validateWords(words,duration){
 if(!Array.isArray(words)||!words.length||!Number.isFinite(duration)||duration<=0)fail('Measured words required');
 let end=0;
 for(const [i,w] of words.entries()){
  if(typeof w.w!=='string'||!w.w.trim()||![w.s,w.e].every(Number.isFinite)||w.s<0||w.s<end-1e-6||w.e<=w.s||w.e>duration+1e-6)fail('Invalid word interval '+i);
  if(w.estimated)fail('Estimated timings are not final evidence');end=w.e;
 }
 return words;
}
export function frameRange(p,a=0,b=p.durationFrames){
 if(![a,b].every(Number.isSafeInteger)||a<0||b<=a||b>p.durationFrames)fail('Use ordered integer frame boundaries within the project');
 return Array.from({length:b-a},(_,i)=>(a+i)/p.fps);
}
export function validateInspection(r,expectedFrame){
 if(!r||r.frame!==expectedFrame||!Number.isInteger(r.checks)||r.checks<=0||!Array.isArray(r.failures)||!Array.isArray(r.warnings))fail('Missing or empty inspection evidence');
 if(r.failures.length)fail('Scene check failed: '+r.failures.join('; '));
 return r;
}
export function schema(){return {schemaVersion:1,id:'new-film',style:'dimensional',fps:30,width:1080,height:1920,durationFrames:150,voice:null,words:null,shots:[{id:'opening',startFrame:0,endFrame:150,allowStill:false}]};}
