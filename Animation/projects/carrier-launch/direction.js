export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
// Held explanatory bearings and short motivated dollies; no endless camera orbit.
export const shots=[
 {id:'where-is-the-runway',start:0,end:3.25,scene:'cat',eye:[-39,20,34],to:[-43,21,38],aim:[-64,17,6],fov:42,cue:'opening'},
 {id:'a-short-floating-runway',start:3.25,end:7.75,scene:'cat',eye:[440,260,300],to:[465,280,315],aim:[0,13,0],fov:43,cue:'scale'},
 {id:'middle-of-the-ocean',start:7.75,end:13.65,scene:'cat',eye:[365,120,220],to:[340,108,215],aim:[-5,16,0],fov:44},
 {id:'accelerator-and-pray',start:13.65,end:16.95,scene:'pilot',eye:[1.7,2.5,-6.8],to:[1.5,2.5,-6.5],aim:[0,1.65,-.2],fov:42},
 {id:'not-quite',start:16.95,end:19.0,scene:'cat',eye:[-43,20,25],to:[-42,19,24],aim:[-60,16,6],fov:43},
 {id:'meet-the-catapult',start:19.0,end:22.63,scene:'cat',eye:[-43,18,22],to:[-48,17,18],aim:[-58.5,14.8,6],fov:43,cue:'catapult'},
 {id:'the-deck-does-the-accelerating',start:22.63,end:28.0,scene:'cat',eye:[45,55,112],to:[30,50,103],aim:[-25,14,6],fov:43,cue:'track'},
 {id:'launch-bar-and-shuttle',start:28.0,end:32.6,scene:'cat',eye:[-54,16.0,11.2],to:[-55,15.8,10.8],aim:[-60.1,14.65,6],fov:43,cue:'bar'},
 {id:'engines-ready',start:32.6,end:34.5,scene:'cat',eye:[-87,18,23],to:[-85,18,22],aim:[-68,16,6],fov:42,cue:'engines'},
 {id:'locked-to-the-shuttle',start:34.5,end:37.85,scene:'cat',eye:[-55.6,15.7,10.2],to:[-55.9,15.65,9.9],aim:[-60.05,14.6,6],fov:42,cue:'lock'},
 {id:'catapult-launch',start:37.85,end:41.0,scene:'cat',follow:'cat',eye:[17,15,58],to:[11,9,46],aim:[2,2,0],fov:47,cue:'launch'},
 {id:'clear-of-the-bow',start:41,end:44.0,scene:'cat',eye:[215,41,110],to:[260,51,130],aim:[155,29,6],follow:'departure',fov:45},
 {id:'slingshot-analogy',start:44,end:47.138,scene:'analogy',eye:[30,18,45],to:[29,17,43],aim:[0,2,0],fov:43,cue:'analogy'},
 {id:'a-different-kind-of-carrier',start:47.138,end:50.55,scene:'ski',eye:[181,77,190],to:[170,67,180],aim:[33,17,3],fov:43,cue:'ski'},
 {id:'ski-jump-profile',start:50.55,end:54.0,scene:'ski',eye:[125,33,120],to:[123,32,116],aim:[120,17,6],fov:41,cue:'ski'},
 {id:'a-curved-bow',start:54.0,end:57.45,scene:'ski',eye:[120,26,91],to:[122,25,88],aim:[118,17,6],fov:41,cue:'ramp'},
 {id:'thrust-up-the-ramp',start:57.45,end:61.25,scene:'ski',follow:'skiRun',eye:[17,16,120],to:[17,16,118],aim:[13,2,0],fov:43,cue:'rampLaunch'},
 {id:'upward-departure',start:61.25,end:64.478,scene:'ski',follow:'ski',eye:[12,9,68],to:[16,11,75],aim:[2,1,0],fov:44,cue:'rampLift'},
 {id:'one-more-trick',start:64.478,end:66.2,scene:'cat',eye:[440,245,300],to:[430,241,295],aim:[0,14,0],fov:43},
 {id:'turn-into-the-wind',start:66.2,end:69.5,scene:'cat',eye:[350,330,280],to:[345,326,278],aim:[0,10,0],fov:44,cue:'heading'},
 {id:'airflow-over-the-wings',start:69.5,end:73.9,scene:'wing',eye:[25,18,36],to:[24,17,35],aim:[0,3,0],fov:44,cue:'airflow'},
 {id:'powerful-engines',start:73.9,end:76.6,scene:'cat',eye:[-87,18,23],to:[-85,18,23],aim:[-68,16,6],fov:43,cue:'engines'},
 {id:'catapult-or-ramp',start:76.6,end:78.9,scene:'ski',eye:[155,42,130],to:[152,41,128],aim:[95,18,6],fov:43,cue:'ski'},
 {id:'wind-assistance',start:78.9,end:81.15,scene:'wing',eye:[25,18,36],to:[24,17,35],aim:[0,3,0],fov:44,cue:'airflow'},
 {id:'floating-airport',start:81.15,end:85.7,scene:'cat',eye:[410,180,290],to:[435,195,310],aim:[25,18,0],fov:44,cue:'finalLaunch'},
 {id:'entire-warship',start:85.7,end:90.635334,scene:'cat',follow:'final',eye:[80,23,14],to:[90,25,16],aim:[-15,-3,0],fov:45,cue:'ending'}
];
export function directionAt(t){const d=shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1),u=smooth(d.start,d.end,t);return{...d,eye:lerp(d.eye,d.to||d.eye,u),aim:[...d.aim]};}
