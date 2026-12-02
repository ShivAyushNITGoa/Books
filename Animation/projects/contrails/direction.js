export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const shot=(start,end,id,scene,eye,aim,extra={})=>({start,end,id,scene,eye,aim,toEye:eye.map((v,i)=>v+([-.6,.1,-.6][i])),toAim:aim,fov:44,...extra});
// Every narration clause is mapped in storyboard.json. Short connective words
// stay within their action, rather than provoking meaningless half-second cuts.
export const shots=[
 shot(0,2.307,'hook','lookout',[6,3.4,18],[-.7,6,-15],{fov:48}),
 shot(2.307,5.867,'white-line-in-sky','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(5.867,7.215,'smoke-question','identity',[2,1,19],[0,0,0]),
 shot(7.215,8.671,'healthy-running-engine','flight',[10,-3,-10],[3.25,-.8,-.3]),
 shot(8.671,11.541,'pilot-doodles','cockpit',[3.2,2.7,-6.0],[0,1.4,-.35]),
 shot(11.541,13.824,'follow-the-wake','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(13.824,15.781,'not-smoke-but-ice','identity',[1,.8,18],[0,0,0]),
 shot(15.781,18.196,'first-cloud-reveal','groundSky',[0,1.65,0],[10,183,-220],{fov:40,toEye:[0,1.65,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true,quick:true}),
 shot(18.196,21.866,'airplane-makes-cloud','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(21.866,24.739,'investigate-the-nozzle','flight',[11,-3,11],[3.25,-.7,1.7],{toEye:[9.6,-2.7,10]}),
 shot(24.739,28.710,'high-above-river-valley','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(28.710,32.345,'freezing-temperature','cold',[5,2,17],[0,0,0]),
 shot(32.345,35.042,'fuel-combustion','engine',[5,3,22],[1,.1,0],{toEye:[4.7,2.9,21.5]}),
 shot(35.042,37.890,'water-in-exhaust','engine',[7,2.6,19],[3.1,.1,0]),
 shot(37.890,42.696,'warm-and-cold-mix','micro',[.5,1,22],[0,0,0],{phase:'mix'}),
 shot(42.696,45.965,'nucleation-and-freezing','micro',[2,1,13],[0,0,0],{phase:'nucleate'}),
 shot(45.965,48.769,'millions-of-crystals','micro',[12,5,21],[0,0,-5],{phase:'stream',fov:50}),
 shot(48.769,50.144,'ice-cloud-burst','micro',[12,5,21],[0,0,-5],{phase:'burst',fov:50,quick:true}),
 shot(50.144,52.995,'a-trail-appears','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(52.995,57.799,'contrail-name','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(57.799,58.839,'but-wait','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(58.839,62.254,'short-lived-trail','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,fullPlane:true}),
 shot(62.254,64.668,'hours-in-the-sky','groundSky',[0,1.65,0],[10,183,-220],{fov:43,toEye:[.5,1.68,-.3],toAim:[10,183,-220],groundObserver:true,planeLeavesFrame:true}),
 shot(64.668,69.464,'ambient-moisture','moisture',[2,1,18],[0,1,0]),
 shot(69.464,72.846,'dry-air-sublimation','micro',[1,1,14],[0,0,0],{phase:'sublimate'}),
 shot(72.846,77.256,'humid-air-deposition','micro',[1.6,1,15],[0,0,0],{phase:'deposit'}),
 shot(77.256,78.052,'ice-crystals-grow','micro',[1.3,1,16],[0,0,0],{phase:'grow',toEye:[1.3,1,15.5]}),
 shot(78.052,81.171,'spreading-contrail-cirrus','groundSky',[0,1.65,0],[10,183,-220],{fov:48,toEye:[.4,1.68,-.3],toAim:[-35,185,-220],groundObserver:true}),
 shot(81.171,85.868,'look-up-again','lookout',[5.2,3.3,18],[-.5,6,-15],{fov:48}),
 shot(85.868,96.4,'cloud-artist-payoff','compare',[0,2,55],[0,1,0],{toEye:[0,2,53],toAim:[0,1,0],fov:42})
];
export function directionAt(t){const s=shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1),u=s.quick?smooth(s.start,s.start+.32,t):smooth(s.start,s.end,t),mix=(a,b)=>a.map((v,j)=>v+(b[j]-v)*u);return{...s,eye:mix(s.eye,s.toEye),aim:mix(s.aim,s.toAim)};}
