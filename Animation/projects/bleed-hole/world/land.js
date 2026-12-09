// The vast world far below the flight level: a sky dome, patchwork fields,
// a winding river, a coast and sea to the east, a town, an airport with a
// runway and parked airliners, forests, a ring of snow-capped mountains and
// a scattered layer of low clouds. Everything here is static scenery
// (batched); the whole ground drifts slowly aft (pure function of time) so
// the hero aircraft reads as flying.
import{T,mat,mesh,box,ball,batch}from'./geometry.js';
import{M,cloud}from'./props.js';
import{airliner}from'./plane.js';

export const GROUND=-140;
const hash=i=>{const s=Math.sin(i*91.7+17.3)*43758.5453;return s-Math.floor(s);};

export function buildLand(scene){
 // ---- sky dome: vertical gradient, never fogged
 const dome=new T.SphereGeometry(1500,40,20),cols=[];
 const hor=new T.Color(0xc4d6e1),mid=new T.Color(0x93b6d0),top=new T.Color(0x5f8fbc),low=new T.Color(0xb3c5cf);
 const pa=dome.attributes.position;
 for(let i=0;i<pa.count;i++){const y=pa.getY(i)/1500;const c=new T.Color();
  if(y<0)c.copy(hor).lerp(low,Math.min(1,-y*3));else if(y<.25)c.copy(hor).lerp(mid,y/.25);else c.copy(mid).lerp(top,Math.min(1,(y-.25)/.55));
  cols.push(c.r,c.g,c.b);}
 dome.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const sky=new T.Mesh(dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));
 sky.renderOrder=-10;scene.add(sky);
 // a soft sun disc high in the south-west
 const sun=mesh(scene,new T.CircleGeometry(38,32),new T.MeshBasicMaterial({color:0xfff4dc,fog:false,transparent:true,opacity:.9,depthWrite:false}),[-700,620,-1050]);
 sun.lookAt(0,0,0);sun.renderOrder=-9;
 const land=new T.Group();land.position.y=GROUND;scene.add(land);
 const S=new T.Group();land.add(S);
 const flat=m=>{const c=m.clone();c.flatShading=true;return c;};
 const rockF=flat(M.rock),rockD=flat(M.rockDark),snowF=flat(M.snow),treeF=flat(M.tree),treeD=flat(M.treeDark);
 // base plate + patchwork fields (west of the coast)
 box(S,M.grassDark,[0,-1.5,0],[3200,2,3200]);
 const fieldM=[M.grass,M.grassDark,M.sand,mat(0x9aa865,1,0),mat(0xb7a76a,1,0),mat(0x6f8f58,1,0)];
 for(let gx=-14;gx<8;gx++)for(let gz=-12;gz<12;gz++){const k=gx*57+gz*13;
  const w=52+hash(k)*28,d=40+hash(k+3)*26;
  box(S,fieldM[Math.floor(hash(k+7)*fieldM.length)],[gx*72+hash(k+1)*10,-.4+((gx&1)*2+(gz&1))*.04,gz*64+hash(k+2)*10],[w,.4,d]);} // R10: overlapping fields get 4 distinct top levels (no coplanar z-fight)
 // sea + beach to the east
 box(S,M.sea,[1100,.15,0],[1300,.5,3200]);
 box(S,M.sand,[452,-.1,0],[30,.4,3200]);
 // winding river from the north-west hills to the sea
 {let x=-900,z=-700;for(let i=0;i<46;i++){const nx=x+30,nz=z+Math.sin(i*.42)*24+14;
  const len=Math.hypot(nx-x,nz-z),seg=box(S,M.sea,[(x+nx)/2,.12,(z+nz)/2],[len+4,.3,14]);seg.rotation.y=-Math.atan2(nz-z,nx-x);x=nx;z=nz;}
  for(let i=0;i<6;i++){const seg=box(S,M.sea,[x+i*20+10,.12,z+i*8],[26,.3,16]);seg.rotation.y=-.38;}}
 // roads (asphalt) between town, airport and coast
 for(const[x,z,l,r]of[[-260,-260,620,0],[60,-60,560,Math.PI/2],[-120,140,700,.18],[250,-360,420,-.5]]){const o=box(S,M.asphalt,[x,.2,z],[l,.3,7]);o.rotation.y=r;}
 // town: blocks of buildings around (-230,-280)
 const bm=[M.building,M.buildingWarm,M.facade,M.building];
 for(let i=0;i<150;i++){const a=hash(i)*Math.PI*2,r=Math.sqrt(hash(i+40))*110;
  const x=-230+Math.cos(a)*r*1.3,z=-290+Math.sin(a)*r,h=4+hash(i+9)*hash(i+11)*34*(1-r/140);
  const w=6+hash(i+5)*9,d=6+hash(i+6)*9;
  box(S,bm[i%4],[x,h/2,z],[w,h,d]);box(S,M.roofM,[x,h+.3,z],[w*.9,.6,d*.9]);}
 // small villages
 for(const[cx,cz]of[[-520,240],[180,420],[-60,-620],[320,160]])for(let i=0;i<22;i++){const x=cx+(hash(i+cx)-.5)*80,z=cz+(hash(i+cz)-.5)*60,h=3+hash(i*3+cz)*6;
  box(S,M.buildingWarm,[x,h/2,z],[5,h,6]);box(S,M.roofM,[x,h+.4,z],[5.6,.8,6.6]);}
 // airport south-east: runway + markings, taxiway, apron, terminal, tower
 const ap=new T.Group();ap.position.set(150,0,-330);S.add(ap);
 box(ap,M.asphalt,[0,.25,0],[460,.3,16]);
 for(let i=0;i<22;i++)box(ap,M.paintW,[-210+i*20,.46,0],[9,.05,.7]);
 for(const s of[-1,1])box(ap,M.paintW,[s*222,.46,0],[10,.05,13]);
 box(ap,M.asphalt,[0,.24,26],[380,.3,8]);
 box(ap,M.concrete,[30,.22,58],[220,.3,52]);
 box(ap,M.facade,[30,6,96],[180,12,22]);box(ap,M.roofM,[30,12.6,96],[184,1.2,26]);
 box(ap,M.building,[150,14,84],[7,28,7]);box(ap,M.facade,[150,30,84],[12,5,12]);
 for(let i=0;i<4;i++)box(ap,M.paintY,[-40+i*46,.44,60],[.6,.05,40]);
 batch(S);
 // parked airliners at the gates (model scale, wheels on the apron)
 for(let i=0;i<4;i++){const a=airliner(ap,{gear:true,ground:-7.5});a.scale.setScalar(.36);a.position.set(-40+i*46,.37+7.5*.36,64);a.rotation.y=Math.PI/2;}
 // forests (faceted cones on trunks), clustered
 const F=new T.Group();land.add(F);
 const cone=new T.ConeGeometry(1,1,6),trunkG=new T.CylinderGeometry(.18,.22,1,5);
 for(const[cx,cz,n,rad]of[[-420,-80,90,120],[-120,260,70,90],[300,240,50,70],[-640,-420,80,140],[40,-520,40,80],[-300,520,60,120]])
  for(let i=0;i<n;i++){const a=hash(i*7+cx)*Math.PI*2,r=Math.sqrt(hash(i*5+cz))*rad,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,h=7+hash(i+cx*.1)*7;
   mesh(F,trunkG,M.trunk,[x,1.2,z],[1.6,2.4,1.6]);mesh(F,cone,i%3?treeF:treeD,[x,2.2+h/2,z],[h*.34,h,h*.34]);}
 batch(F);
 // mountain ring (snow caps) on the far horizon, open toward the sea
 const MT=new T.Group();land.add(MT);
 const mcone=new T.ConeGeometry(1,1,7,1);
 for(let i=0;i<46;i++){const a=Math.PI*.42+i/46*Math.PI*1.25+hash(i)*.05,r=760+hash(i+3)*380;
  const x=Math.cos(a)*r,z=-Math.sin(a)*r,h=150+hash(i+5)*230,w=150+hash(i+8)*170;
  const o=mesh(MT,mcone,i%2?rockF:rockD,[x,h/2-4,z],[w,h,w*.9]);o.rotation.y=hash(i+2)*3;
  const s=mesh(MT,mcone,snowF,[x,h-4-h*.15+1.2,z],[w*.32,h*.32,w*.29]);s.rotation.y=o.rotation.y;}
 for(let i=0;i<24;i++){const a=hash(i+70)*Math.PI*2,r=520+hash(i+71)*160;if(Math.cos(a)>.35)continue; // foothills
  const h=50+hash(i+72)*70,w=110+hash(i+73)*90;mesh(MT,mcone,rockD,[Math.cos(a)*r,h/2-4,-Math.sin(a)*r],[w,h,w]);}
 batch(MT);
 // low cloud layer between flight level and the ground (never near a set)
 const LC=new T.Group();scene.add(LC);
 for(let i=0;i<70;i++){const x=(hash(i+200)-.5)*1300,z=(hash(i+300)-.5)*1300;
  if(Math.abs(x-10)<150&&z>-200&&z<120)continue;
  cloud(LC,[x,-70-hash(i+400)*40,z],7+hash(i+500)*9);}
 batch(LC);
 return{land,lowClouds:LC,update(t){land.position.x=-t*2.4;LC.position.x=-t*3.4;}};
}
