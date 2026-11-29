// Local shot-cue editing model. Never creates measured words or human approvals.
export const MIN_SHOT_SECONDS=1/30;
export const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
export function initialCues(shots,fps,origin='estimated-blocking'){return shots.map(s=>({id:s.id,startSeconds:s.startFrame/fps,origin}));}
export function validateCueList(cues,shots,duration){
 if(!Array.isArray(cues)||cues.length!==shots.length)throw Error('Need exactly '+shots.length+' ordered shot cues.');
 return cues.map((c,i)=>{
  if(!c||c.id!==shots[i].id||typeof c.startSeconds!=='number'||!Number.isFinite(c.startSeconds))throw Error('Invalid cue or shot order at '+(i+1)+'.');
  if(c.startSeconds<0||c.startSeconds>duration-MIN_SHOT_SECONDS)throw Error('Cue outside the VO duration.');
  if(i===0&&c.startSeconds!==0)throw Error('The first shot must start at zero.');
  if(i&&c.startSeconds-cues[i-1].startSeconds<MIN_SHOT_SECONDS-1e-9)throw Error('Shot starts must be ordered with at least one frame between them.');
  if(!['estimated-blocking','pause-fitted-estimate','listening-draft'].includes(c.origin))throw Error('Unknown cue origin; no measured/approved status is accepted here.');
  return {id:c.id,startSeconds:c.startSeconds,origin:c.origin};
 });
}
export function editCue(cues,index,time,shots,duration){
 if(!Number.isInteger(index)||index<=0||index>=cues.length)throw Error('Choose a shot after the opening; the opening is fixed at zero.');
 const copy=cues.map(c=>({...c}));copy[index]={id:copy[index].id,startSeconds:time,origin:'listening-draft'};
 return validateCueList(copy,shots,duration);
}
export function cuePose(time,cues,shots,duration){
 if(!Number.isFinite(time))throw Error('Time must be finite.');
 const t=bound(time,0,duration);let index=0;
 for(let i=1;i<cues.length;i++){if(cues[i].startSeconds>t)break;index=i;}
 const s=shots[index],start=cues[index].startSeconds,end=cues[index+1]?.startSeconds??duration;
 const u=bound((t-start)/(end-start),0,1);
 const frame=Math.min(s.endFrame-1,s.startFrame+Math.floor(u*(s.endFrame-s.startFrame)));
 return {index,id:s.id,u,frame,sourceTime:frame/30,startSeconds:start,endSeconds:end};
}
export function exportDraft(cues,inputs){
 const checked=validateCueList(cues,inputs.shots,inputs.durationSeconds);
 return {schemaVersion:1,kind:'shot-cue-listening-draft',audioSHA256:inputs.audioSHA256,renderBinding:inputs.renderBinding,
  durationSeconds:inputs.durationSeconds,fps:30,shots:checked,
  estimatedCuesRemain:checked.some(c=>c.origin!=='listening-draft'),measuredWordAligned:false,
  humanApproved:false,renderAuthorized:false,
  limits:'Shot boundary listening draft only; not measured word timing or a production approval. No project files are modified by the browser.'};
}
export function importDraft(value,inputs){
 if(!value||value.schemaVersion!==1||value.kind!=='shot-cue-listening-draft')throw Error('This is not a shot-cue listening draft.');
 if(value.audioSHA256!==inputs.audioSHA256||value.renderBinding!==inputs.renderBinding)throw Error('Draft belongs to different audio or scene sources.');
 if(value.fps!==30||value.durationSeconds!==inputs.durationSeconds)throw Error('Draft clock does not match this recording.');
 if(value.measuredWordAligned!==false||value.humanApproved!==false||value.renderAuthorized!==false)throw Error('This tool does not accept word-alignment, approval or render-authorization claims.');
 return validateCueList(value.shots,inputs.shots,inputs.durationSeconds);
}
