export const MAP_CAMERA={position:[0,37,.001],target:[0,0,0],fov:43};
// Final-tempo paragraph boundaries drive these authored, one-direction shots.
const definitions=[
 ['desert-bow','harbour',0,2,[8,3.5,-12],[6,4,-13],[0,1,-2],[0,1,-1]],
 ['ship-graveyard','harbour',2,5,[14,7,-18],[20,10,-24],[-1,1,-2],[1,1,-3]],
 ['no-natural-disaster','harbour',5,8,[-10,4,-12],[-14,6,-14],[0,1,0],[0,1,-1]],
 ['name-the-basin','map',8,10],
 ['basin-1960','map',10,11],
 ['working-port','harbour',11,13,[19,12,-20],[12,8,-17],[0,1,1],[-1,1,1]],
 ['irrigation-plan','irrigation',13,16,[23,17,25],[15,11,24],[0,0,0],[0,1,0]],
 ['cotton-close','irrigation',16,18,[11,4,13],[6,3.4,11],[5,.7,6],[5,.8,5]],
 ['scarcity','irrigation',18,20,[-12,6,16],[-8,5,13],[0,1,1],[0,1,0]],
 ['two-rivers','map',20,21],
 ['turn-the-gate','irrigation',21,22,[-10,6.4,12],[-8,5.5,10],[-1,2,0],[-1,2,0]],
 ['cotton-flow','irrigation',22,24,[17,9,18],[12,7,22],[5,.5,4],[6,.5,5]],
 ['water-budget','map',24,30],
 ['basin-1975','map',30,31],
 ['retreating-berth','harbour',31,34,[13,9,-18],[9,7,-16],[0,.6,0],[-1,.6,0]],
 ['fisheries-collapse','harbour',34,36,[-9,5,-10],[-7,4,-9],[-1,1,1],[-1,1,1]],
 ['afloat-memory','harbour',36,37,[9,5,-12],[7,4,-11],[0,1,-2],[0,1,-2]],
 ['same-boat-dry','harbour',37,39,[7,4,-11],[10,6,-14],[0,1,-2],[0,1,-2]],
 ['basin-1989','map',39,40],
 ['abandoned-port','harbour',40,41,[19,12,-14],[23,15,-19],[2,1,3],[2,1,3]],
 ['salt-crust','village',41,44,[8,2.6,-8],[5,2.2,-7],[0,.4,-2],[0,.4,-1]],
 ['chemical-residue','village',44,45,[7,5,-10],[10,6,-12],[0,1,1],[0,1,2]],
 ['dust-storm','village',45,46,[17,7,-18],[13,6,-17],[0,1,1],[0,1,2]],
 ['climate-extremes','village',46,48,[-13,8,-16],[-9,6,-14],[0,1,2],[0,1,3]],
 ['people-in-the-dust','village',48,50,[9,4,-9],[6,3.4,-8],[1,1,0],[1,1,0]],
 ['orbital-observer','orbit',50,52,[9,5,13],[7,6,12],[0,0,0],[0,0,0]],
 ['basin-2000','map',52,53],
 ['basin-2014','map',53,56],
 ['saving-the-north','dam',56,59,[24,17,28],[18,12,23],[0,1,0],[0,1,0]],
 ['kok-aral-works','dam',59,61,[13,7,16],[9,5,15],[1,1,1],[1,1,1]],
 ['retained-water','dam',61,62,[-14,8,19],[-10,6,16],[0,1,0],[0,1,0]],
 ['fish-return','harbour',62,63,[11,5,-14],[8,4,-13],[0,.8,-2],[0,.8,-2]],
 ['partial-not-total','map',63,66],
 ['warning-from-space','map',66,68],
 ['not-a-machine','irrigation',68,71,[19,12,24],[14,9,22],[0,1,2],[0,1,2]],
 ['one-canal-at-a-time','irrigation',71,74,[12,9,22],[24,16,28],[3,0,2],[2,0,1]],
 ['sea-became-memory','harbour',74,76,[10,4,-13],[24,13,-29],[0,1,-2],[0,1,-2]],
];
export function buildShots(n){
 return definitions.map(([id,scene,a,b,from,to,aim,endAim],i)=>({id,scene,a,b,index:i,
  start:i===0?0:n.segments[a].start,end:b>=n.segments.length?n.duration:n.segments[b].start,
  from:from||MAP_CAMERA.position,to:to||MAP_CAMERA.position,aim:aim||MAP_CAMERA.target,endAim:endAim||MAP_CAMERA.target}));
}
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
export function cameraAt(shot,t){
 const u=Math.max(0,Math.min(1,(t-shot.start)/(shot.end-shot.start)));
 // Positive, nonperiodic speed curve; never reverses or stops mid-shot.
 const v=.35*u+.65*(u*u*(3-2*u));
 const lerp=(a,b)=>a.map((x,i)=>x+(b[i]-x)*v);
 return {position:lerp(shot.from,shot.to),target:lerp(shot.aim,shot.endAim),fov:shot.scene==='map'?43:44};
}
export function mapState(shot,t,n){
 const p=n.segments;
 if(['name-the-basin','basin-1960','two-rivers'].includes(shot.id))return {year:1960,evaporation:false};
 if(shot.id==='water-budget')return {year:1975,evaporation:t>=p[26].start};
 if(shot.id==='basin-1975')return {year:1975};
 if(shot.id==='basin-1989')return {year:1989};
 if(shot.id==='basin-2000')return {year:2000};
 return {year:2014,recovery:t>=p[56].start};
}
export function harbourState(shot,t,n){
 const p=n.segments;
 if(['working-port','afloat-memory','fish-return'].includes(shot.id))return {water:1,working:true,recovery:shot.id==='fish-return'};
 if(shot.id==='retreating-berth')return {water:Math.max(0,1-(t-p[31].start)/(p[34].start-p[31].start)),working:false};
 return {water:0,working:false};
}
export const MAP_YEARS=[1960,1975,1989,2000,2014];
