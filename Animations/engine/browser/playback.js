// Pure visual-preview clock. Root export still captures every integer frame itself.
export function validatePlayback(p){
 if(p?.fps!==30||!Number.isSafeInteger(p.durationFrames)||p.durationFrames<1||p.durationFrames>18000)throw Error('Invalid playback timebase');
 let cursor=0;if(!Array.isArray(p.shots)||!p.shots.length)throw Error('Playback shots required');
 for(const s of p.shots){if(s.startFrame!==cursor||!Number.isSafeInteger(s.endFrame)||s.endFrame<=cursor)throw Error('Invalid playback shot interval');cursor=s.endFrame;}
 if(cursor!==p.durationFrames)throw Error('Playback shots must cover the timeline');
 return p;
}
export function playbackFrame(p,start,elapsedMs){
 if(!Number.isSafeInteger(start)||start<0||start>=p.durationFrames||!Number.isFinite(elapsedMs))throw Error('Invalid playback clock');
 return Math.min(p.durationFrames-1,start+Math.floor(Math.max(0,elapsedMs)*p.fps/1000));
}
export function createPlayback(project,{draw,onChange=()=>{},now,requestFrame,cancelFrame}){
 const p=validatePlayback(project);let frame=0,playing=false,handle=null,anchor=0,started=0,disposed=false,error=null;
 const state=()=>({frame,playing,error,shot:p.shots.find(s=>frame>=s.startFrame&&frame<s.endFrame)?.id});
 const emit=()=>onChange(state()),assertLive=()=>{if(disposed)throw Error('Playback disposed');};
 function pause(){playing=false;if(handle!==null){cancelFrame(handle);handle=null;}emit();}
 function render(target){draw(target/p.fps,1);frame=target;error=null;}
 function fail(e){error=e.message||String(e);pause();}
 function tick(){
  handle=null;if(!playing||disposed)return;
  try{
   const target=playbackFrame(p,anchor,now()-started);if(target!==frame)render(target);
   if(frame===p.durationFrames-1)pause();else{emit();handle=requestFrame(tick);}
  }catch(e){fail(e);}
 }
 function seek(target){
  assertLive();if(!Number.isSafeInteger(target)||target<0||target>=p.durationFrames)throw Error('Invalid playback frame');
  pause();try{render(target);emit();}catch(e){fail(e);throw e;}return state();
 }
 function play(){
  assertLive();if(playing)return state();
  if(frame===p.durationFrames-1)seek(0);
  started=now();if(!Number.isFinite(started))throw Error('Invalid playback clock');
  anchor=frame;playing=true;error=null;emit();handle=requestFrame(tick);return state();
 }
 emit();return {state,seek,play,pause,dispose(){if(disposed)return;pause();disposed=true;}};
}
