/* Beat-specific blocking for 26 narration beats. Both camera setups sample the
 * same progress, so cutting angles does not reset an action. The narration is
 * not dialogue: mouth movement is stylized and not phoneme-synchronized. */
const L=[-.52,1.35,0],R=[.52,1.35,0];
const K=(at,values={})=>({at,left:L,right:R,tilt:0,nod:0,turn:0,mouth:0,phoneLower:0,walk:0,...values});
const profiles={
 idle:{keys:[K(0),K(1)]},
 // Reaching above the desk, inspecting and then resting: an action rather
 // than gestures directed at the audience. Hand endpoints clear the tabletop.
 review:{keys:[K(0,{nod:.05}),K(.28,{nod:.13,left:[-.68,1.85,.20]}),K(.55,{nod:.16,left:[-.77,1.86,.20]}),K(.8,{nod:.10,left:[-.61,1.57,.12]}),K(1,{nod:.02})]},
 overwhelmed:{keys:[K(0,{nod:.08}),K(.24,{nod:.15,left:[-.70,1.85,.20],right:[.65,1.85,.20]}),K(.48,{tilt:-.08,left:[-.55,1.60,.12],right:[.83,1.78,.18]}),K(.75,{tilt:.08,left:[-.73,1.68,.20],right:[.58,1.52,.10]}),K(1,{nod:.08})]},
 explain:{keys:[K(0,{mouth:.4}),K(.22,{mouth:1,right:[.77,1.78,.06],tilt:-.06}),K(.48,{mouth:.6,right:[.38,1.65,0],left:[-.68,1.68,.04]}),K(.74,{mouth:1,right:[.72,1.84,.04],left:[-.42,1.42,0],tilt:.05}),K(1,{mouth:.3})]},
 rapid:{keys:[K(0,{mouth:.5}),K(.18,{mouth:1,right:[.84,1.90,.03],left:[-.72,1.65,.02],tilt:-.08}),K(.4,{mouth:.9,right:[.42,1.52,0],left:[-.84,1.92,0],tilt:.08}),K(.66,{mouth:1,right:[.87,1.86,.03],left:[-.40,1.48,0],tilt:-.06}),K(.85,{mouth:.8,right:[.58,1.56,0],left:[-.70,1.73,0]}),K(1,{mouth:.3})]},
 finish:{keys:[K(0,{mouth:.7,right:[.68,1.67,0]}),K(.35,{mouth:.35,right:[.56,1.49,0]}),K(.7),K(1)]},
 listen:{keys:[K(0,{tilt:.045,turn:-.10}),K(.28,{tilt:.055,turn:-.12,nod:-.05}),K(.48,{tilt:.035,turn:-.12,nod:.07}),K(.72,{tilt:.05,turn:-.10}),K(1,{tilt:.02,turn:-.06})]},
 distracted:{keys:[K(0,{turn:-.12}),K(.35,{turn:.15,tilt:.10,left:[-.40,1.50,0]}),K(.7,{turn:.19,tilt:.08}),K(1,{turn:-.05})]},
 question:{keys:[K(0,{tilt:-.08}),K(.3,{right:[.31,2.22,.40],tilt:-.14}),K(.65,{right:[.31,2.22,.40],tilt:-.08,nod:.04}),K(1,{right:[.55,1.55,.04],tilt:.03})]},
 present:{keys:[K(0),K(.24,{mouth:.6,right:[.80,1.85,.05]}),K(.55,{mouth:1,right:[.90,1.96,.04],left:[-.54,1.48,0],tilt:.04}),K(.8,{mouth:.5,right:[.70,1.70,0]}),K(1)]},
 interrupt:{keys:[K(0,{mouth:.5}),K(.18,{mouth:1,right:[.92,1.95,.02],tilt:-.10}),K(.4,{mouth:1,right:[.90,1.95,.02],left:[-.57,1.65,0]}),K(.68,{mouth:.7,right:[.65,1.70,0],tilt:.05}),K(1)]},
 surprised:{keys:[K(0,{turn:-.10}),K(.25,{tilt:.12,nod:.07,left:[-.55,1.52,0]}),K(.6,{tilt:.10,nod:.04}),K(1,{tilt:.03})]},
 propose:{keys:[K(0,{tilt:.05}),K(.22,{mouth:.4,left:[-.62,1.63,.01]}),K(.48,{mouth:1,left:[-.95,2.02,.03],right:[.62,1.55,0]}),K(.72,{mouth:.6,left:[-.78,1.80,0],right:[.64,1.62,0]}),K(1,{mouth:.2,left:[-.55,1.44,0]})]},
 agree:{keys:[K(0,{turn:-.08}),K(.28,{nod:-.06,tilt:.03}),K(.43,{nod:.09,right:[.64,1.59,0]}),K(.68,{nod:-.04,right:[.64,1.59,0]}),K(1)]},
 reply:{phone:true,keys:[K(0,{phoneLower:.35,tilt:-.08}),K(.22,{phoneLower:0,tilt:-.12}),K(.65,{phoneLower:0,tilt:-.10}),K(.85,{phoneLower:.12,tilt:-.05}),K(1,{phoneLower:.3})]},
 pausePhone:{phone:true,keys:[K(0,{tilt:-.12,phoneLower:0}),K(.30,{tilt:-.12,phoneLower:0}),K(.64,{tilt:-.02,phoneLower:1}),K(1,{tilt:.035,phoneLower:1})]},
 reflect:{keys:[K(0),K(.25,{right:[.30,2.20,.40],tilt:-.14,nod:-.03}),K(.65,{right:[.30,2.20,.40],tilt:-.10,nod:.02}),K(1,{right:[.48,1.52,.05],tilt:.02})]},
 walkThink:{keys:[K(0,{walk:.8,tilt:-.06}),K(.4,{walk:1,tilt:-.09}),K(.75,{walk:.65,tilt:-.04}),K(1,{walk:.25,tilt:0})]},
 boundary:{phone:true,keys:[K(0,{phoneLower:0,tilt:-.08}),K(.35,{phoneLower:1,tilt:0}),K(.55,{phoneLower:1,left:[-.80,1.88,.04],tilt:.04}),K(.78,{phoneLower:1,left:[-.65,1.65,.04],walk:1}),K(1,{phoneLower:1,walk:.6})]},
 decide:{keys:[K(0,{tilt:-.08,turn:-.12}),K(.25,{turn:.12,right:[.68,1.70,.03]}),K(.55,{turn:-.12,left:[-.68,1.70,.03],right:[.48,1.45,0]}),K(.8,{right:[.30,2.20,.40],tilt:-.12,turn:0}),K(1,{tilt:.02})]},
 reassuring:{keys:[K(0,{tilt:.04}),K(.28,{mouth:.6,right:[.74,1.68,.02]}),K(.58,{mouth:.7,left:[-.70,1.67,.02],right:[.56,1.55,0]}),K(.8,{mouth:.3}),K(1)]}
};
// A, B, C: the same character's identity and action persist across angle cuts.
const PLAN=[
 ['idle','review','idle'], ['overwhelmed','review','idle'], ['idle','listen','idle'], ['idle','question','idle'],
 ['idle','reflect','idle'], ['overwhelmed','review','idle'], ['idle','listen','idle'], ['idle','walkThink','idle'],
 ['idle','review','idle'], ['overwhelmed','listen','listen'], ['overwhelmed','listen','surprised'], ['idle','listen','idle'],
 ['idle','propose','idle'], ['agree','agree','agree'], ['idle','reflect','idle'], ['idle','reply','idle'],
 ['idle','pausePhone','idle'], ['idle','reassuring','idle'], ['idle','listen','idle'], ['idle','reflect','idle'],
 ['idle','boundary','idle'], ['idle','decide','idle'], ['idle','question','idle'], ['idle','decide','idle'],
 ['overwhelmed','review','idle'], ['idle','listen','idle']
];
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
// Anticipation, contact and release for three deliberate screen taps. Beat
// progress is the single clock so a cut or seek never resets the gesture.
export const REPLY_TAPS=[.25,.45,.65];
export function replyTap(p){
 let pulse=0;
 for(const at of REPLY_TAPS){const d=p-at;let v=0;if(d>=-.075&&d<0)v=smooth((d+.075)/.075);else if(d>=0&&d<.025)v=1;else if(d>=.025&&d<.10)v=1-smooth((d-.025)/.075);pulse=Math.max(pulse,v)}
 return {pulse,visibleMessages:1+REPLY_TAPS.filter(at=>p>=at).length};
}

const blend=(a,b,t)=>Array.isArray(a)?a.map((n,i)=>n+(b[i]-n)*t):a+(b-a)*t;
export function actingFor(shot,who,p,time){
 const role={A:0,B:1,C:2}[who],name=PLAN[shot.beatIndex]?.[role]||'idle',profile=profiles[name];
 const keys=profile.keys;let next=keys.findIndex(k=>k.at>=p);if(next<0)next=keys.length-1;const b=keys[next],a=keys[Math.max(0,next-1)],q=b.at===a.at?0:smooth((p-a.at)/(b.at-a.at));
 const pose={profile:name,phone:!!profile.phone,progress:p,tap:name==='reply'?replyTap(p):null};for(const key of ['left','right','tilt','nod','turn','mouth','phoneLower','walk'])pose[key]=blend(a[key],b[key],q);
 if(name==='listen'&&who!=='B')pose.turn=-pose.turn;
 // The VO is external narration, not an exchange. Never fake lip sync.
 pose.mouth=0;
 return pose;
}
export const actingPlan=PLAN;
