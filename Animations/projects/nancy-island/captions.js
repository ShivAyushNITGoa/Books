// Exactly one short caption cue, selected from the authoritative audio frame.
export function captionAt(cues,frame){let lo=0,hi=cues.length-1,found=-1;while(lo<=hi){const mid=(lo+hi)>>1;if(cues[mid].startFrame<=frame){found=mid;lo=mid+1;}else hi=mid-1;}const c=cues[found];return c&&frame<c.endFrame?c:null;}
