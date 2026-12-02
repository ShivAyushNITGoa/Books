export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
// Authored shots. Cuts are deliberate editorial changes of scale (including a
// clearly schematic molecular insert), not an alleged continuous real flight.
export const shots=[
 {start:0,end:5.8,id:'hook',scene:'flight',eye:[30,16,-43],aim:[-.5,3,3],toEye:[28,15,-41],toAim:[-.5,3,3],fov:43},
 {start:5.8,end:8.67,id:'engine-question',scene:'flight',eye:[10,1.4,-9],aim:[3.25,-.7,-.2],toEye:[9,1.5,-7],toAim:[3.25,-.7,0],fov:42},
 {start:8.67,end:11.54,id:'pilot-joke',scene:'cockpit',eye:[2.3,2.1,-4.4],aim:[0,1.55,.1],toEye:[1.8,2.1,-4],toAim:[0,1.6,.1],fov:43},
 {start:11.54,end:15.78,id:'not-smoke',scene:'flight',eye:[29,15,-41],aim:[-1,3,3],toEye:[28,15,-39],toAim:[-1,3,3],fov:43},
 {start:15.78,end:21.86,id:'first-cloud-reveal',scene:'flight',eye:[31,17,-44],aim:[-1,3,3],toEye:[28,15,-40],toAim:[-1,3,3],fov:46},
 {start:21.86,end:24.739,id:'how',scene:'flight',eye:[12,3,-13],aim:[3.25,-.5,1],toEye:[9,1.6,-7],toAim:[3.25,-.8,.4],fov:44},
 {start:24.739,end:32.345,id:'cold-altitude',scene:'flight',eye:[32,21,-45],aim:[-1,3,4],toEye:[30,19,-43],toAim:[-1,3,4],fov:44},
 {start:32.345,end:37.89,id:'hot-exhaust',scene:'flight',eye:[10,2.5,11],aim:[3.25,-.8,1.8],toEye:[9,2,10],toAim:[3.25,-.8,2.2],fov:43},
 {start:37.89,end:49.78,id:'ice-crystal-formation',scene:'micro',eye:[1,1,15],aim:[0,0,0],toEye:[3,1.4,13.5],toAim:[.2,.2,0],fov:44},
 {start:49.78,end:57.6166,id:'contrail-name',scene:'flight',eye:[32,18,-45],aim:[-1,3,4],toEye:[29,16,-42],toAim:[-1,3,4],fov:45},
 {start:57.6166,end:60.8,id:'but-wait',scene:'flight',eye:[30,16,-42],aim:[-1,3,3],toEye:[29,16,-41],toAim:[-1,3,3],fov:44},
 {start:60.8,end:80.9857,id:'moisture-comparison',scene:'compare',eye:[0,2,57],aim:[0,1,0],toEye:[0,2,55],toAim:[0,1,0],fov:42},
 {start:80.9857,end:85.868,id:'remember',scene:'flight',eye:[30,16,-42],aim:[-1,3,3],toEye:[28,15,-41],toAim:[-1,3,3],fov:44},
 {start:85.868,end:97,id:'cloud-artist-payoff',scene:'compare',eye:[0,2,55],aim:[0,1,0],toEye:[0,2,53],toAim:[0,1,0],fov:42}
];
export function directionAt(t){const shot=shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1),u=shot.id==='first-cloud-reveal'?smooth(shot.start,shot.start+.32,t):smooth(shot.start,shot.end,t),mix=(a,b)=>a.map((v,j)=>v+(b[j]-v)*u);return{...shot,eye:mix(shot.eye,shot.toEye),aim:mix(shot.aim,shot.toAim)};}
