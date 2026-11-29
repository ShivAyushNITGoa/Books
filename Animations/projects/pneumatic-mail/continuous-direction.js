// R08: deliberate continuous camera coverage. All keys are absolute source
// frames; beat IDs never instantiate/reset a camera or hide geometry.
import {outPath,returnPath,JAM_U} from './district-layout.js';
import {monotoneSpline} from '../../engine/dimensional/math.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const keys=[],key=(t,eye,aim)=>keys.push({t,eye,aim});
function follow(t,path,u){const p=path.getPoint(u);key(t,[p.x+1,-1.65,8],[p.x,p.y,p.z]);}
// Load: begin with an intimate task, not a distant building survey.
key(0,[-22.7,2.8,2.3],[-23.9,1.46,-4.12]);
key(40,[-22.9,2.62,1.9],[-23.95,1.44,-4.12]);
key(65,[-22.5,2.2,5.5],[-22.8,.3,2.7]);
for(const t of [92,100,110,115,120,130,138])follow(t,outPath,ease((t-64)/106));
key(150,[24,1.1,6.5],[24,.2,2.65]);
key(170,[25.3,2.65,2],[24.05,1.5,-4.05]);
key(211,[25.1,2.6,1.8],[24,1.5,-4.05]);
// Establish geography once, then commit to the return journey.
key(250,[61,28,43],[3,.4,-15]);
key(282,[26,3.1,4.5],[24.2,1.4,-4.1]);
key(304,[26.2,-1.45,8],[25.5,-3,.7]);
for(const t of [320,332,340,352,365])follow(t,returnPath,ease((t-282)/141));
key(382,[7,6.5,12],[12,.2,-1]);
key(416,[48.2,3.8,6],[50,1.8,-4]);
key(460,[49.1,3.5,4.4],[50,1.8,-4]);
key(535,[50.9,3.3,3.1],[50,1.8,-4]);
// Explain the mechanism on the permanent teaching bench in this same district.
// This replaces the old 100-unit out-and-back camera detour during two short lines.
key(573,[51.15,2.8,4.6],[50,1.36,-1.35]);
key(625,[50.95,2.72,4.4],[50,1.36,-1.35]);
key(666,[50.75,2.65,4.3],[50,1.36,-1.35]);
key(706,[50.8,3.6,3.5],[50,1.85,-4]);
key(796,[50.4,3.45,3.2],[50,1.82,-4]);
key(824,[8,11,15],[-8,.8,-4]);
key(853,[-22.6,2.8,2.7],[-23.9,1.5,-4.05]);
key(908,[-22.85,2.6,1.9],[-23.95,1.44,-4.1]);
// Pressure insert at the dispatch junction: no premature dash to the remote plant.
key(966,[-20.9,2.85,1.8],[-22.5,1.95,-4.1]);
key(995,[-21,2.7,2.8],[-22.5,1.8,-4.1]);
for(const t of [1020,1032,1044,1056])follow(t,outPath,ease((t-957)/128));
key(1070,[24,1.2,6.5],[24,.3,2.65]);
key(1085,[25.25,2.75,2.2],[24,1.5,-4.1]);
key(1138,[25.0,2.65,2.0],[24,1.48,-4.1]);
for(const t of [1170,1175,1182,1193,1204,1216,1220])follow(t,returnPath,ease((t-1138)/122));
key(1252,[22,11,28],[8,.5,-9]);
// Street congestion has a real street-level subject: the cart near x=10.
key(1304,[15,7,16],[10.8,1,-.2]);
key(1360,[12.8,4.8,10],[10.7,.95,.45]);
key(1400,[5,5.5,8],[0,.6,-6]);
key(1434,[2.1,6,-5.6],[0,1.1,-12]);
key(1475,[1.5,5.9,-6.1],[0,1.14,-12]);
key(1503,[1.3,2.0,10],[-3,-.7,2.7]);
key(1538,[1.1,-1.55,8],[-.5,-2.2,1.7]);
key(1560,[2,1,7],[5,-.5,2.65]);
key(1588,[1.5,6.1,-6.8],[0,1.14,-12]);
key(1640,[.85,6.15,-7.1],[0,1.14,-12]);
key(1700,[-.05,6.1,-7.2],[0,1.14,-12]);
key(1746,[-.6,6,-7.0],[0,1.14,-12]);
key(1778,[25.35,2.85,2.6],[24.05,1.5,-4.05]);
key(1840,[25.15,2.7,2.1],[24,1.46,-4.1]);
key(1915,[24.9,2.65,2.0],[23.95,1.45,-4.1]);
key(1947,[1.1,6,-6.7],[0,1.14,-12]);
key(1986,[.8,5.85,-6.7],[0,1.14,-12]);
key(2025,[1.1,2.8,2.4],[0,1.36,-4.15]);
key(2053,[8,2.1,8],[7,.1,1.7]);
for(const t of [2080,2090,2100,2108,2120,2130,2140])follow(t,returnPath,JAM_U*ease((t-2065)/87));
key(2180,[1.3,-1.9,6.3],[.69,-3,.7]);
key(2236,[1.1,-1.95,6.1],[.69,-3,.7]);
key(2263,[1.2,-.55,8.5],[0,-1.9,1.1]);
key(2280,[1.1,-.6,8.1],[0,-1.9,1.1]);
key(2312,[-46.5,-.9,10.4],[-48,-2.1,-.1]);
key(2345,[-46.8,-1,10.1],[-48,-2.1,-.1]);
for(const t of [2380,2390,2405,2420,2440])follow(t,returnPath,JAM_U+(1-JAM_U)*ease((t-2295)/200));
key(2473,[28,10,12],[40,1,-4]);
key(2499,[50.9,3.35,3.1],[50,1.9,-4]);
key(2558,[50.65,3.25,2.9],[50,1.9,-4]);
// Deliberate progression: motor vehicle -> postal paperwork -> communications -> closure.
key(2598,[69.2,3.0,8.0],[66,1.1,.45]);
key(2620,[69.0,2.9,7.8],[66,1.08,.45]);
key(2651,[68.1,3.2,2.5],[67.1,1.15,-3.6]);
key(2700,[66.0,2.85,2.2],[65,1.35,-3.6]);
key(2738,[65.9,2.8,2.0],[65,1.36,-3.6]);
key(2772,[66.1,3.3,1.5],[65.35,2.1,-4.6]);
key(2818,[82.5,2.85,3.5],[82.2,1.6,-3.8]);
key(2878,[82.25,2.75,3.2],[82.1,1.6,-3.8]);
key(2912,[80.9,2.8,3.2],[81.8,1.5,-3.8]);
key(2963,[40,18,32],[8,.3,-14]);
key(3008,[-12,6.0,20],[-16,-1.0,2.7]);
key(3045,[-18,-.9,11],[-18,-2.2,1.7]);
key(3080,[-43,1,11],[-47,-1.6,2.7]);
key(3104,[-46.5,-.9,10.4],[-48,-2.1,-.1]);
key(3120,[-46.7,-.9,10.2],[-48,-2.1,-.1]);
// The tracked carrier completes the existing return loop. Bookend on dispatch,
// only 24 units from the air plant, instead of a 72-unit last-second camera whip.
key(3148,[-22.7,2.75,2.1],[-23.95,1.47,-4.1]);
key(3180,[-22.95,2.62,1.85],[-23.95,1.46,-4.1]);
export const continuousKeys=keys.sort((a,b)=>a.t-b.t);
export function continuousCamera(frame){
 const f=Math.max(0,Math.min(3180,frame));
 const eye=monotoneSpline(continuousKeys,f,'eye'),aim=monotoneSpline(continuousKeys,f,'aim');
 // Lip attention is authored in the global keys, not warped after interpolation.
 return {eye,aim,fov:48,track:'one-city-single-camera',u:f/3180,continuous:true};
}
