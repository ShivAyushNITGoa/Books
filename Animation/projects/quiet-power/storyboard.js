/* Shot plan: timing fractions subdivide each real narration clip. The nine
 * clip boundaries come from audio-timing.json; within each clip the edit is an
 * estimate, not a forced-aligned transcript. Camera coordinates use a 540×960
 * stage. All changes are hard editorial cuts unless the camera's own move is
 * explicitly indicated below. */
const S=(end,title,place,action,focus,move,overlay='',note='')=>
  ({end,title,place,action,focus,move,overlay,note});
// focus/move: [x,y,zoom,yaw]. The move is a slow 3D camera move during the shot.
export const SHOT_GROUPS=[
 [
  S(.17,'Opening question','office','hook',[270,500,1.08,0],[270,500,1.16,.035],'कम बोलने वालों को क्यों सुनते हैं?','Wide establishing view of both contrasting characters.'),
  S(.55,'Too many explanations','office','overExplain',[165,520,1.9,-.1],[172,520,2.0,-.05],'','Cut to the animated speaker; overlapping speech marks build.'),
  S(.82,'The attentive listener','office','listen',[385,520,1.85,.1],[380,520,1.98,.04],'','Reverse reaction; a third colleague turns toward the listener.'),
  S(1,'The question','atrium','question',[270,500,1.1,-.04],[270,505,1.24,.04],'आखिर ऐसा क्यों?','A brief question image before the explanation.')
 ],
 [
  S(.48,'Clarity has impact','studio','clarity',[270,510,1.2,-.08],[270,515,1.35,.04],'स्पष्टता और प्रभाव','One clear idea replaces a cluster of marks.'),
  S(1,'Constant chatter','office','noise',[175,520,1.65,-.08],[190,525,1.8,.04],'','The other two become distracted by repeated speech.')
 ],
 [
  S(.35,'First, listen','office','listen',[375,520,1.8,.1],[370,520,1.9,.04],'सुनना','Held reaction and attentive eye direction.'),
  S(.68,'Understand before speaking','corridor','think',[270,530,1.2,-.08],[300,525,1.32,.06],'समझना','Follow B out into the connecting corridor; show a pause.'),
  S(1,'One considered thought','studio','clearAnswer',[270,520,1.4,.08],[270,520,1.6,.01],'सोच-समझकर बोलना','B points to a simple plan, not a speech bubble storm.')
 ],
 [
  S(.42,'Workplace disagreement','meeting','meeting',[270,510,1.12,-.07],[280,525,1.28,.03],'','Establish a table, project board and three coworkers.'),
  S(1,'Interrupting the room','meeting','interrupt',[155,520,1.8,-.1],[168,520,1.95,-.04],'','A interrupts; B and C pause on opposite sides of the table.')
 ],
 [
  S(.43,'Listen to the whole room','meeting','meetingListen',[375,520,1.8,.1],[370,520,1.92,.04],'','B listens without speaking; hold on the reaction.'),
  S(.74,'Offer a solution','meeting','solution',[270,520,1.12,-.07],[315,525,1.36,.06],'समस्या का समाधान देखते हैं','B gestures to the project board; the group turns toward it.'),
  S(1,'The direction changes','meeting','agree',[270,515,1.2,.07],[270,520,1.3,-.02],'','Overlapping marks give way to a simple shared plan.')
 ],
 [
  S(.24,'A different setting','home','homeTalk',[270,515,1.12,-.05],[270,525,1.25,.04],'','In the relationship example, the office group gives way to a home conversation.'),
  S(.68,'Every message gets a reply','home','reply',[155,525,1.75,-.1],[170,525,1.9,-.04],'','A repeatedly types and checks the phone.'),
  S(1,'Choose not to react immediately','courtyard','pause',[270,520,1.2,-.07],[300,520,1.35,.05],'हर बात का जवाब जरूरी नहीं','B pauses, lowers the phone and looks up in the courtyard.')
 ],
 [
  S(.23,'Not a call to be silent','atrium','balance',[270,510,1.15,-.06],[270,515,1.25,.04],'चुप रहना जरूरी नहीं','Contrast silence with a considered response.'),
  S(.47,'First: listen','meeting','listen',[375,520,1.7,.1],[370,520,1.86,.04],'पहले सुनिए','B attends while A finishes.'),
  S(.70,'Second: think','studio','think',[270,525,1.3,-.08],[280,525,1.47,.04],'बोलने से पहले सोचिए','A pauses at a desk; a visible idea is considered.'),
  S(1,'Third: set a boundary','corridor','boundary',[270,520,1.16,-.09],[280,520,1.3,.07],'बार-बार सफाई मत दीजिए','A lowers the phone and moves toward the exit.')
 ],
 [
  S(.35,'Thought, clarity, conduct','courtyard','clarity',[270,520,1.15,-.08],[280,520,1.3,.05],'सोच • स्पष्टता • व्यवहार','Three concepts are anchored to the characters’ choices.'),
  S(.68,'Ask yourself','corridor','question',[270,520,1.18,.08],[270,520,1.35,-.04],'एक सवाल पूछिए','Tracking move toward the quiet decision point.'),
  S(1,'What am I trying to say?','studio','choice',[270,520,1.25,-.07],[270,520,1.42,.04],'जरूरी बात या सिर्फ बोलने की बेचैनी?','Two alternative symbols resolve into a pause.')
 ],
 [
  S(.56,'Return to the busy conversation','office','overExplain',[170,520,1.75,-.1],[180,520,1.9,-.04],'','Return to the opening situation for the loop.'),
  S(1,'Return to listening','office','listen',[380,520,1.75,.1],[375,520,1.9,.04],'','End with the listener as colleagues turn toward him.')
 ]
];

export function compileShots(manifest){
 if(manifest.clips.length!==SHOT_GROUPS.length)throw Error('Narration clip count does not match shot plan');
 const result=[];
 manifest.clips.forEach((clip,i)=>{
  const from=clip.start,to=i+1<manifest.clips.length?manifest.clips[i+1].start:manifest.duration;
  let previous=0;
  for(const shot of SHOT_GROUPS[i]){
   if(shot.end<=previous||shot.end>1)throw Error(`Invalid shot fraction in clip ${i+1}`);
   result.push({...shot,clip:i+1,start:from+(to-from)*previous,endTime:from+(to-from)*shot.end});
   previous=shot.end;
  }
  if(previous!==1)throw Error(`Clip ${i+1} does not end at fraction 1`);
 });
 return result;
}
export function findShot(shots,time){
 return shots.find(s=>time>=s.start&&time<s.endTime)||shots[shots.length-1];
}
export function cameraAt(shot,time){
 const t=Math.max(0,Math.min(1,(time-shot.start)/(shot.endTime-shot.start)));
 const q=t*t*(3-2*t),a=shot.focus,b=shot.move;
 let [x,y,z,yaw]=a.map((v,i)=>v+(b[i]-v)*q);
 x=Math.max(270/z,Math.min(540-270/z,x));
 y=Math.max(480/z,Math.min(960-480/z,y));
 return {x,y,z,yaw,progress:t};
}
