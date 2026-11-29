// Exactly one short caption cue, selected from the authoritative audio frame.
// Media currentTime can stay task-stable during synchronous WebGL rendering.
// Compensate only that measured render interval, re-anchoring every live frame.
// Offline capture and paused seeking must remain strictly source-frame based.
export function captionFrame(sceneFrame,audioTime,playing,deterministic,durationFrames,renderElapsedMs=0){return playing&&!deterministic?Math.max(0,Math.min(durationFrames-1,Math.floor((audioTime+Math.max(0,renderElapsedMs)/1000)*30+1e-4))):sceneFrame;}
export function captionAt(cues,frame){let lo=0,hi=cues.length-1,found=-1;while(lo<=hi){const mid=(lo+hi)>>1;if(cues[mid].startFrame<=frame){found=mid;lo=mid+1;}else hi=mid-1;}const c=cues[found];return c&&frame<c.endFrame?c:null;}
