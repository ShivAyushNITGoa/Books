// One absolute-time source for boat movement. Story/camera layers must not
// override these transforms. Boarding berths are in the target ship's LOCAL
// coordinates, not the ship's world-space center.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const mix=(a,b,u)=>a+(b-a)*u;
export const ENEMY_YAW=Math.PI*.18;
export function enemyPose(i,t=0){return{x:-15+i*16,y:.05*Math.sin(t*.7+i),z:65+i*15,yaw:ENEMY_YAW,roll:.012*Math.sin(t*.55+i),scale:i===0?1.35:.95};}
export function shipPoint(i,x,z){const e=enemyPose(i),c=Math.cos(e.yaw),s=Math.sin(e.yaw);return[e.x+e.scale*(c*x+s*z),e.z+e.scale*(-s*x+c*z)];}
function lerpKeys(keys,f,d){
 let a=keys[0];for(let i=1;i<keys.length;i++){const b=keys[i];if(f<=d.frame(b.p)){const u=ease((f-d.frame(a.p))/(d.frame(b.p)-d.frame(a.p)));return{x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),yaw:mix(a.yaw??0,b.yaw??0,u)};}a=b;}
 return{x:a.x,z:a.z,yaw:a.yaw??0};
}
export function boatPose(i,f,d){
 const t=f/30;
 const voyage=()=>({x:mix(-22+i*2.6,-4+i*2.6,d.phase(f,37,39)),z:14+50*d.phase(f,36,41)+i*1.8,yaw:0});
 if(f<=d.frame(40))return{...voyage(),y:.06*Math.sin(t*2+i)};
 const at40={x:-4+i*2.6,z:14+50*d.phase(d.frame(40),36,41)+i*1.8};
 const pair=i%2,target=i<2?0:1,late=i>=2;
 const staging={x:-23+i*4,z:47};
 const local=(p,x,z)=>{const[xw,zw]=shipPoint(target,x,z);return{p,x:xw,z:zw,yaw:ENEMY_YAW};};
 const zSlot=pair?2.8:-2.8,outerLane=pair?12:7;
 const keys=[{p:40,...at40},{p:41,...staging},{p:late?43.4:41.4,...staging},
  {p:late?43.65:41.9,x:staging.x,z:34},
  {p:late?43.95:42.9,x:pair?10:4,z:34},
  ...(!late?[{p:43.2,x:pair?6:0,z:55}]:[]),
  local(late?44.35:43.45,outerLane,late?-13:-6),
  local(late?44.7:43.8,outerLane,zSlot),
  local(late?45:44,3.9,zSlot),
  local(48,3.9,zSlot)];
 return{...lerpKeys(keys,f,d),y:.06*Math.sin(t*2+i)};
}
export function applyVesselMotion(w,f,d){
 const p=d.state(f).paragraph,t=f/30;
 w.enemies.forEach((ship,i)=>{const e=enemyPose(i,t);ship.root.visible=p>=17&&p<=47;ship.root.position.set(e.x,e.y,e.z);ship.root.rotation.set(0,e.yaw,e.roll);ship.root.scale.setScalar(e.scale);});
 w.boats.forEach((boat,i)=>{const q=boatPose(i,f,d);boat.root.visible=p>=35&&p<=47;boat.root.position.set(q.x,q.y,q.z);boat.root.rotation.set(0,q.yaw,0);
  const nearest=Math.min(...w.enemies.map(s=>Math.hypot(q.x-s.root.position.x,q.z-s.root.position.z))),fold=ease((16-nearest)/5);
  boat.oars.forEach((oar,j)=>oar.rotation.y=mix(Math.sin(t*2.4+i)*.6*(j?1:-1),Math.PI/2,fold));
 });
}
// Separating-axis clearance for conservative waterline footprints. Positive is
// separated. This also catches boats overlapping each other while alongside.
export function footprintGap(a,b){
 const axes=q=>[[Math.cos(q.yaw),-Math.sin(q.yaw)],[Math.sin(q.yaw),Math.cos(q.yaw)]],aa=axes(a),bb=axes(b);
 const radius=(q,basis,v)=>q.halfX*Math.abs(basis[0][0]*v[0]+basis[0][1]*v[1])+q.halfZ*Math.abs(basis[1][0]*v[0]+basis[1][1]*v[1]);
 return Math.max(...[...aa,...bb].map(v=>Math.abs((a.x-b.x)*v[0]+(a.z-b.z)*v[1])-radius(a,aa,v)-radius(b,bb,v)));
}
export function vesselClearance(f,d){
 const boats=Array.from({length:4},(_,i)=>({...boatPose(i,f,d),halfX:.65,halfZ:2.15}));
 const ships=Array.from({length:3},(_,i)=>{const e=enemyPose(i,f/30);return{...e,halfX:2.15*e.scale,halfZ:6.4*e.scale};});
 const rows=[];boats.forEach((b,i)=>{ships.forEach((s,j)=>rows.push({kind:'boat-ship',boat:i,other:j,gap:footprintGap(b,s)}));for(let j=i+1;j<boats.length;j++)rows.push({kind:'boat-boat',boat:i,other:j,gap:footprintGap(b,boats[j])});});return rows;
}

export function worldVesselClearance(w){
 const boats=w.boats.map(b=>({x:b.root.position.x,z:b.root.position.z,yaw:b.root.rotation.y,halfX:.65,halfZ:2.15,visible:b.root.visible}));
 const ships=w.enemies.map(e=>({x:e.root.position.x,z:e.root.position.z,yaw:e.root.rotation.y,halfX:2.15*e.root.scale.x,halfZ:6.4*e.root.scale.z,visible:e.root.visible}));
 const rows=[];boats.forEach((b,i)=>{if(!b.visible)return;ships.forEach((s,j)=>{if(s.visible)rows.push({kind:'boat-ship',boat:i,other:j,gap:footprintGap(b,s)});});for(let j=i+1;j<boats.length;j++)if(boats[j].visible)rows.push({kind:'boat-boat',boat:i,other:j,gap:footprintGap(b,boats[j])});});return{boats,ships,rows};
}
