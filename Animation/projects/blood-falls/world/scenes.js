// ONE persistent, connected Antarctic world (Carrington model). Taylor
// Glacier terminus in the north, Blood Falls stain on its snout, frozen
// Lake Bonney in front, a field camp on the lake ice, and two science
// dioramas east (subglacial cutaway; microbial brine dome). Every shot
// frames a place inside this single scene graph; all motion is a pure
// function of absolute time.
import{T,mat,mesh,box,ball,rod,fin,arrow,batch}from'./geometry.js';
import{character,SKINS,HAIRS}from'./characters.js';
import{C,M,label,cloud,sun,snowField,skua}from'./props.js';
export const ZONES={aerial:[0,0,0],glacier:[0,0,0],falls:[0,0,0],lake:[0,0,0],camp:[0,0,0],sub:[0,0,0],micro:[0,0,0]};
function stage(){const scene=new T.Scene();scene.background=new T.Color(0xa9c2d4);scene.fog=new T.Fog(0xa9c2d4,90,320);scene.add(new T.HemisphereLight(0xeaf2f8,0x3a4656,2.6));const sunL=new T.DirectionalLight(0xffe8c4,2.7);sunL.position.set(-30,42,26);scene.add(sunL);const rim=new T.DirectionalLight(0xbcd4e6,1.0);rim.position.set(24,14,-40);scene.add(rim);return scene;}
const faceTo=(c,x,z)=>{c.root.rotation.y=Math.atan2(x-c.root.position.x,z-c.root.position.z);};
const lbs=m=>{m=m.clone();m.side=T.FrontSide;return m;};
export function buildScenes(runs){
 const scene=stage();
 // --- Valley base: moraine floor + frozen Lake Bonney + shore ridges.
 const G=new T.Group();scene.add(G);
 box(G,M.moraine,[0,-.35,-24],[190,.5,160]);
 box(G,M.rockDark,[0,-.15,34],[190,.3,60]);
 // Frozen lake: white-blue slab south of the snout.
 box(G,M.lake,[-6,-.06,-52],[76,.2,44]);
 box(G,M.lakeDeep,[-6,-.28,-52],[78,.3,46]);
 for(let i=0;i<10;i++)box(G,M.ice,[-40+i*5.6,.14,-36-((i*7)%3)],[2.2,.06,1.6]);
 for(const[mx,mz,w]of[[-46,-40,30],[14,-42,34]])box(G,M.moraine,[mx,.1,mz],[w,.5,3]);
 // Pressure ridges + ice blocks near the snout.
 for(const[bx,bz,s]of[[-34,-63,1.6],[-27,-66,1.2],[-6,-64,1.4],[2,-60,1.1],[-40,-58,1.3]])
  ball(G,M.iceBlue,[bx,.5,bz],[s,s*.62,s*.8]);
 // Valley walls (Kukri-hills style), low so corridors stay open.
 box(G,M.rock,[72,3,-30],[30,6,28]);box(G,M.rockDark,[72,6.1,-30],[32,1,28]);
 box(G,M.rock,[-74,4,-36],[30,9,40]);box(G,M.rockDark,[-74,8.6,-36],[32,1.2,42]);
 for(let i=0;i<8;i++)ball(G,M.rock,[58+((i*53)%26),.6,-26-((i*31)%22)],[1.1,.7,1.1]);
 // --- Taylor Glacier terminus: the big blue-white face in the north.
 const GL=new T.Group();scene.add(GL);
 box(GL,M.ice,[0,14.5,-104],[170,31,56]);
 box(GL,M.ice,[0,28,-76],[172,4,4]);
 // The south FACE at z=-76: layered, crevassed, slightly darker at depth.
 box(GL,M.iceBlue,[0,13,-75.6],[168,29,.8]);
 for(let i=0;i<6;i++)box(GL,M.iceShadow,[-62+i*24,4.4+((i*13)%4),-75.4],[16+((i*7)%6),2.2,.5]);
 for(let i=0;i<5;i++)box(GL,M.iceDeep,[-52+i*22,22+((i*9)%3),-75.5],[10,1.6,.4]);
 // Crevasses and seracs on the face.
 for(const[cx,cy,cw]of[[-44,9,2.2],[-8,6,1.8],[28,11,2.6],[52,7,2.0],[-28,18,1.6]])
  box(GL,M.iceDeep,[cx,cy,-75.2],[cw,7,.7]);
 for(const[sx,sy]of[[-58,16],[-20,20],[18,17],[44,20]])box(GL,M.ice,[sx,sy,-74.9],[7,4.5,1.4]);
 // --- BLOOD FALLS: the rust stain on the snout + the spill on the lake ice.
 const BF=new T.Group();scene.add(BF);
 const stain=new T.Group();BF.add(stain);
 const plane=(w,h,color,op,pos)=>mesh(stain,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color,transparent:true,opacity:op,side:T.DoubleSide}),pos);
 // Vertical streaks down the face from the vent at (-16,13.4).
 plane(3.4,12.6,C.blood,.92,[-16,7.6,-75.05]);
 plane(6.2,10.2,C.bloodDark,.55,[-16.6,7.2,-75.0]);
 const mainStreak=plane(1.6,12.2,C.bloodBright,.95,[-16,7.4,-74.95]);
 const pulse=plane(1.1,9.4,C.bloodFresh,.9,[-16.1,8.2,-74.9]);
 // Terraced stain fan at the base of the face (local XY, then placed).
 const fanShape=(pts,color,op,pos,rot)=>{const s=new T.Shape();s.moveTo(...pts[0]);for(const q of pts.slice(1))s.lineTo(...q);s.closePath();
  const o=mesh(stain,new T.ShapeGeometry(s),new T.MeshBasicMaterial({color,transparent:true,opacity:op,side:T.DoubleSide}),pos);if(rot)o.rotation.x=rot;return o;};
 fanShape([[-3.3,1.1],[3.4,1.1],[8.1,-6.2],[-6.6,-7.0]],C.blood,.85,[-16.5,6.0,-74.88]);
 fanShape([[-8.0,-.4],[6.8,-.4],[12.6,-6.6],[-12.8,-8.2]],C.bloodDark,.5,[-16.5,5.4,-74.7]);
 // The spill across the lake ice toward Lake Bonney (flat, +y local -> -z),
 // hugging the snout: z -70..-61, leaving the mid-lake ice white.
 fanShape([[-7,0],[6.5,0],[8.6,-12],[-8.8,-13]],C.blood,.6,[-15,1.06,-70],-Math.PI/2);
 fanShape([[-5,0],[4.5,0],[6.4,-8],[-6.8,-9]],C.bloodBright,.42,[-15,1.14,-69],-Math.PI/2);
 // Brine droplets crawling down the streak (pure function of time).
 const drops=new T.Group();BF.add(drops);
 for(let i=0;i<9;i++){const o=ball(drops,new T.MeshBasicMaterial({color:C.bloodFresh,transparent:true}),[0,0,0],[.13,.13,.13]);o.userData.seed=((i*97)%83)/83;}
 // Vent lip + outflow mouth detail.
 box(BF,M.iceDeep,[-16,13.6,-74.7],[2.6,1.2,1.4]);
 box(BF,M.bloodDark,[-16,13.0,-74.55],[1.8,.7,.5]);
 // --- Field camp on the lake ice (east shore).
 const CAMP=new T.Group();scene.add(CAMP);
 const tent=(x,z,rot)=>{const g=new T.Group();fin(g,[[-1.6,0],[1.6,0],[0,2.2]],2.6,M.tent,[x,0,z]);g.rotation.y=rot;return g;};
 CAMP.add(tent(19.4,-46.2,.5));CAMP.add(tent(25.6,-48.2,-.4));
 rod(CAMP,M.gear,[28.6,0,-41.4],[28.6,2.9,-41.4],.05);rod(CAMP,M.gear,[28.6,2.9,-41.4],[27.9,3.3,-41.4],.04);rod(CAMP,M.gear,[28.6,2.9,-41.4],[29.3,3.3,-41.4],.04);
 ball(CAMP,M.cream,[27.9,3.35,-41.4],[.09,.09,.09]);ball(CAMP,M.cream,[29.3,3.35,-41.4],[.09,.09,.09]);
 // Weather mast with spinning cups.
 rod(CAMP,M.gear,[30.4,0,-44.2],[30.4,5.6,-44.2],.06);
 const cups=new T.Group();CAMP.add(cups);cups.position.set(30.4,5.2,-44.2);
 rod(cups,M.gold,[0,0,0],[.7,0,0],.04);ball(cups,M.cream,[.75,0,0],[.14,.14,.14]);ball(cups,M.cream,[-.05,.1,0],[.12,.12,.12]);
 // Instrument box on a tripod + sled + crates.
 rod(CAMP,M.gear,[16.8,0,-43.2],[16.5,1.1,-42.9],.05);rod(CAMP,M.gear,[17.2,0,-43.2],[16.9,1.1,-43.5],.05);rod(CAMP,M.gear,[16.8,0,-42.8],[17.1,1.1,-43.2],.05);
 box(CAMP,M.gear,[16.8,1.35,-43.1],[.7,.5,.55]);
 box(CAMP,M.moraine,[13.2,.3,-45.6],[2.6,.3,1.1]);ball(CAMP,M.iceBlue,[12.0,.45,-45.6],[.35,.35,.35]);ball(CAMP,M.iceBlue,[14.4,.45,-45.6],[.35,.35,.35]);
 box(CAMP,M.gold,[22.2,.35,-41.0],[.9,.7,.9]);
 // Flag line pointing the way to the falls.
 for(let i=0;i<5;i++){rod(CAMP,M.gear,[12-i*3.4,0,-45.5+i*1.6],[12-i*3.4,1.5,-45.5+i*1.6],.03);
  mesh(CAMP,new T.PlaneGeometry(.9,.5),new T.MeshBasicMaterial({color:C.bloodBright,side:T.DoubleSide}),[12-i*3.4,1.42,-45.5+i*1.6-.26]);}
 // --- Subglacial cutaway diorama (east of camp): a museum cross-section wall.
 const SUB=new T.Group();scene.add(SUB);
 box(SUB,M.iceBlue,[62,11.5,-63],[21,26,4.2]);
 box(SUB,M.rock,[62,-1.2,-63],[22,2.4,4.6]);
 for(let i=0;i<5;i++)box(SUB,M.ice,[62,4.2+i*4.2,-61.1],[18,1.5,.6]);
 box(SUB,M.brine,[62,1.3,-61.1],[19,2.6,.7]);
 mesh(SUB,new T.PlaneGeometry(16.5,2.2),new T.MeshBasicMaterial({color:C.micro,transparent:true,opacity:.35}),[62,2.2,-60.65]);
 for(const[cx,cy,r]of[[57,6,.5],[59,10,.45],[61,14,.4],[58,17,.35],[55,20,.3]])rod(SUB,M.brine,[cx,1.8,-61.05],[cx+(cy>10?.9:.6),cy+2.6,-61.05],r);
 arrow(SUB,C.bloodBright,[55,3,-60.55],[55,9.4,-60.55],.22);
 arrow(SUB,C.bloodBright,[59,3.6,-60.55],[59,10.4,-60.55],.22);
 arrow(SUB,C.bloodBright,[65,3.2,-60.55],[65,8.6,-60.55],.22);
 box(SUB,M.sulfur,[68.6,3.4,-60.7],[1.5,1.5,.4]);
 // --- Microbial brine dome (further east-south): the hidden world.
 const MI=new T.Group();scene.add(MI);MI.position.set(44,0,-28);
 const dome=mesh(MI,new T.SphereGeometry(8.4,24,16,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:0x14343c,roughness:.4,metalness:.1,transparent:true,opacity:.94,side:T.DoubleSide}),[0,0,0]);
 ball(MI,M.microDeep,[0,-.4,0],[7.6,.9,7.6]);
 const channel=rod(MI,new T.MeshStandardMaterial({color:C.microDeep,roughness:.35,emissive:C.micro,emissiveIntensity:.4}),[-4,0,0],[4,.6,0],1.3);
 mesh(MI,new T.PlaneGeometry(6.4,1.1),new T.MeshBasicMaterial({color:C.micro,transparent:true,opacity:.4}),[0,.75,0]);
 const microbes=new T.Group();MI.add(microbes);
 const mm=new T.MeshStandardMaterial({color:C.micro,roughness:.35,emissive:C.microDeep,emissiveIntensity:.55});
 for(let i=0;i<7;i++){const g=new T.Group();ball(g,mm,[0,0,0],[.42,.34,.3]);
  rod(g,new T.MeshBasicMaterial({color:C.sulfur}),[.3,0,0],[1.5,((i%3)-1)*.24,0],.06);
  ball(g,new T.MeshBasicMaterial({color:C.sulfur}),[-.14,.1,0],[.09,.09,.09]);
  g.userData.orbit=[1.6+((i*53)%37)/10,1+((i*31)%23)/12,i*2.2];
  microbes.add(g);}
 for(let i=0;i<9;i++)ball(MI,new T.MeshBasicMaterial({color:C.sulfur,transparent:true,opacity:.5}),[-4.4+((i*37)%92)/10,1.1+((i*23)%30)/10,2-((i*41)%38)/10],[.1,.1,.1]);
 // --- Cast: field crew on the lake ice.
 const crew={
  mara:character(CAMP,{skin:SKINS[3],hair:{style:'bun',color:HAIRS[0]},headgear:'cap',outfit:{jacket:0xc4483a,pants:0x31424e,shoes:0x22303a},accessory:'tablet',pose:'hold',phase:.2}),
  kai:character(CAMP,{skin:SKINS[1],hair:{style:'curly',color:HAIRS[2]},headgear:'cap',outfit:{jacket:0xd97b3a,pants:0x31424e,shoes:0x22303a},mouth:'open',pose:'point',phase:1.5}),
  walker:character(CAMP,{skin:SKINS[5],hair:{style:'crop',color:HAIRS[3]},headgear:'cap',outfit:{jacket:0x3a4750,pants:0x31424e,shoes:0x22303a,vest:true},walk:true,phase:.6})};
 crew.mara.root.position.set(17.8,0,-44.4);faceTo(crew.mara,-16,-66);
 crew.kai.root.position.set(20.9,0,-47.6);faceTo(crew.kai,-16,-66);
 crew.walker.root.position.set(12,0,-45.5);
 // --- Sky life.
 sun(scene,[-120,60,40]);
 for(const[cx,cy,cz,s]of[[-40,34,10,2.2],[30,40,-8,1.6],[64,44,18,2.6],[-76,38,-2,1.8]])cloud(scene,[cx,cy,cz],s);
 const birds=new T.Group();scene.add(birds);
 for(let i=0;i<3;i++)skua(birds,[-10+i*7,22+i*2.4,-30-i*4],i*2.1);
 const snow=snowField(scene);
 // --- Labels (science wayfinding, world-space).
 label(SUB,'SUBGLACIAL RESERVOIR',[62,20.5,-60.4],2.4,'#f5e5c6');
 label(SUB,'IRON-RICH BRINE',[62,2.9,-60.4],1.7,'#f5e5c6');
 {const lb=label(MI,'IRON + SULFUR MICROBES',[0,9.6,.4],2.0,'#bff2e6');lb.rotation.y=Math.PI;lb.material=lbs(lb.material);}
 label(GL,'TAYLOR GLACIER',[-14,26.5,-75.3],3.0,'#eaf2f8');
 label(BF,'BLOOD FALLS',[-16,15.6,-74.4],2.2,'#ffd9c4');
 {const lb=label(CAMP,'FIELD CAMP',[22.5,4.4,-43.6],1.6,'#f5e5c6');lb.rotation.y=Math.PI;}
 const lakeLabel=label(G,'LAKE BONNEY',[-30,.9,-34.5],2.0,'#dff0f6');
 lakeLabel.rotation.x=-Math.PI/2.6;
 // --- Render-order guard for transparent stain planes.
 stain.children.forEach((o,i)=>{o.renderOrder=2+i;});
 const fx={stain,pulse,mainStreak,drops,cups,microbes,dome,channel,crew,birds,snow};
 function update(t,ru,{shot}={}){
  // Blood Falls pulse: episodic venting, pure function of absolute time.
  const cycle=Math.max(0,Math.sin(t*.16))**2.2;
  const surge=.5+.5*Math.sin(t*.42+1.1);
  pulse.scale.y=.55+.75*cycle+surge*.18;
  pulse.material.opacity=.55+.42*cycle;
  mainStreak.material.opacity=.8+.2*surge;
  // Brine droplets crawl down the stain face on staggered loops.
  for(const d of drops.children){const u=((t*.24+d.userData.seed*2.4)%1.6)/1.6;
   d.position.set(-16+Math.sin(d.userData.seed*6.3)*.7,13-u*11.4,-74.7-u*.5);
   d.material.opacity=Math.min(1,u*4)*Math.max(0,1-(u-.8)*5);}
  // Weather mast cups spin.
  cups.rotation.y=t*1.9;
  // Microbes orbit the brine channel; the dome glow breathes.
  for(const g of microbes.children){const[rr,hh,ph]=g.userData.orbit;
   g.position.set(Math.cos(t*.5+ph)*rr,hh+.25*Math.sin(t*.9+ph),Math.sin(t*.5+ph)*rr);
   g.rotation.y=-(t*.5+ph);}
  channel.material.emissiveIntensity=.3+.25*Math.sin(t*1.3);
  dome.material.opacity=.9+.06*Math.sin(t*.8);
  // Camp crew: idle sway; walker loops a short instrument circuit.
  crew.mara.update(t,{pose:'hold'});crew.kai.update(t,{pose:'point'});
  crew.walker.update(t,{pose:'walk'});
  const wph=t*.22,vx=Math.cos(wph)*5.2,vz=-Math.sin(wph)*2.6;
  crew.walker.root.position.set(16+5.2*Math.sin(wph),0,-45+2.6*Math.cos(wph));
  crew.walker.root.rotation.y=Math.atan2(vx,vz);
  // Skuas bank in a slow holding circle.
  birds.children.forEach((b,i)=>{const ph=b.userData.phase;
   b.position.set(-14+Math.cos(t*.31+ph)*16,22+i*2.2+Math.sin(t*.7+ph)*1.2,-32+Math.sin(t*.31+ph)*9);
   b.rotation.y=Math.atan2(-Math.sin(t*.31+ph),Math.cos(t*.31+ph))+Math.PI/2;
   const flap=Math.sin(t*6.4+ph)*.5;const W=b.userData.wings;if(W){W[0].rotation.z=flap;W[1].rotation.z=-flap;}});
  // Snow drifts on a pure global-time cycle.
  const sp=snow.userData.spread,org=snow.userData.origin;
  for(const d of snow.userData.drops){const[se0,se1,se2]=d.userData.seed;
   d.position.set(org[0]+(se0-.5)*sp[0],org[1]+(((t*snow.userData.speed[1])+se1)%1-.5)*sp[1],org[2]+(se2-.5)*sp[2]);}
 }
 return{scene,update,fx,zones:ZONES,crew};
}
