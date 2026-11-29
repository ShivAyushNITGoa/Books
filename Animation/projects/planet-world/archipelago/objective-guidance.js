import {currentObjective,islandUnlocked} from './levels.js';
import {missionStep,MISSIONS} from './missions.js';
// Resolve both targets from authoritative progress; guides are display-only and
// never affect route validation, objective completion or unlocks.
export function levelGuide(levelState,destinations){const objective=currentObjective(levelState),point=objective?.destination&&destinations[objective.destination];return point?{kind:'level',destination:objective.destination,label:objective.label,point}:null;}
export function missionGuide(levelState,missionState,id,destinations){if(!id||!MISSIONS.some(m=>m.id===id)||!islandUnlocked(levelState,id))return null;const step=missionStep(missionState,id),point=step&&destinations[step.destination];return point?{kind:'mission',id,destination:step.destination,label:step.label,point}:null;}
// Screen-space indicators use different shapes as well as colours.
export function drawGuidePin(ctx,kind,x,y,size){ctx.save();ctx.lineWidth=Math.max(1.5,size*.18);ctx.strokeStyle=kind==='level'?'#50350e':'#07554c';ctx.fillStyle=kind==='level'?'#ffcc70':'#68f4df';ctx.beginPath();if(kind==='level'){ctx.moveTo(x,y-size);ctx.lineTo(x+size,y+size*.8);ctx.lineTo(x-size,y+size*.8);ctx.closePath();ctx.fill();ctx.stroke();}else{ctx.rect(x-size,y-size,size*2,size*2);ctx.strokeStyle='#164039';ctx.lineWidth=Math.max(3,size*.38);ctx.stroke();ctx.strokeStyle='#68f4df';ctx.lineWidth=Math.max(1.5,size*.18);ctx.stroke();}ctx.restore();}
