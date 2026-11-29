// R06: measured separation, human-sized props. Only connecting infrastructure
// grows; clerks, desks, letters and machinery retain their original dimensions.
import {roundedPath,THREE} from './three-kit.js';
export const DISTRICTS={dispatch:[-24,0,-4],receive:[24,0,-4],planning:[0,0,-12],history:[50,0,-4],communications:[65,0,-3.6],modern:[82,0,-3.8],airPlant:[-48,-3.8,0],repair:[0,-3.8,1.7]};
export const OUT_LEVEL=-2.2,RETURN_LEVEL=-3,FLOOR=-3.8;
export const d=[-23.82,1.36,-4.15],r=[24.18,1.36,-4.15];
export const outgoing=[d,[-22.5,1.36,-4.15],[-22.5,OUT_LEVEL,-4.15],[-22.5,OUT_LEVEL,1.7],[22.5,OUT_LEVEL,1.7],[22.5,OUT_LEVEL,-4.15],[22.5,1.36,-4.15],r];
export const returning=[r,[25.5,1.36,-4.15],[25.5,RETURN_LEVEL,-4.15],[25.5,RETURN_LEVEL,.7],[-25.5,RETURN_LEVEL,.7],[-25.5,RETURN_LEVEL,-4.15],[-25.5,1.36,-4.15],d];
export const outPath=roundedPath(outgoing,.8),returnPath=roundedPath(returning,.8);
let best=Infinity,jam=.5;for(let i=0;i<=8192;i++){const p=returnPath.getPoint(i/8192),e=p.distanceToSquared(new THREE.Vector3(.69,RETURN_LEVEL,.7));if(e<best){best=e;jam=i/8192;}}
export const JAM_U=jam;
export const DISTRICT_SEPARATION={stationDistance:48,historyToModern:32,airPlantToRepair:48,minimumSurfaceLocationDistance:Math.min(...Object.values(DISTRICTS).filter(p=>p[1]===0).flatMap((a,i,all)=>all.slice(i+1).map(b=>Math.hypot(...a.map((v,j)=>v-b[j])))))};
