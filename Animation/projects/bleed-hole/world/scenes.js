// ONE persistent, connected world for the bleed-hole film (R02: vast).
// The hero airliner flies at the centre of a huge landscape (fields, river,
// town, airport, sea, mountain ring, low clouds). Inside it: the full cabin
// with passengers, airflow and the hero window (bleed hole). Beside it in
// the sky: the exploded window cutaway (outer / middle + bleed hole / inner
// panes, pressure arrows, airflow, moisture), the myth-busting cards, and a
// model airliner climbing above a cloud deck. Every shot frames a place in
// this single graph; all motion is a pure function of absolute time.
import{T,mat,mesh,box,ball,rod,fin,batch}from'./geometry.js';
import{C,M,label,cloud,particleFlow,arrowRow}from'./props.js';
import{airliner,HERO}from'./plane.js';
import{buildCabin}from'./cabin.js';
import{buildLand}from'./land.js';
export const ZONES={exterior:[3.6,2.6,7.6],closeup:[3,2.2,-6],cabin:[3.6,2.6,-5],cutaway:[30,3,-41],hole:[30,1.6,-40.8],sky:[10,20,-68],mist:[30,3.1,-42.3],myths:[46,4,-41]};
const clamp01=v=>Math.max(0,Math.min(1,v));
// aligned word onsets (narration.json): mistake, crack, cool (phrase 16)
const MYTH_AT=[58.28,59.29,60.59];
export function buildScenes(runs){
 const scene=new T.Scene();scene.background=new T.Color(0xc4d6e1);scene.fog=new T.Fog(0xc4d6e1,190,1450);
 scene.add(new T.HemisphereLight(0xeef4f8,0x5a6a58,2.4));
 const sunL=new T.DirectionalLight(0xffe9c8,2.6);sunL.position.set(-26,38,30);scene.add(sunL);
 const fill=new T.DirectionalLight(0xcfe2ee,1.1);fill.position.set(20,10,-50);scene.add(fill);
 const G=new T.Group();scene.add(G);
 const world=buildLand(scene);
 // ---------- HERO AIRLINER (cabin inside, real window openings) ----------
 const hero=airliner(G,{openings:true,gear:false});
 const cab=buildCabin(G);const hw=cab.hw;
 // ---------- EXPLODED CUTAWAY east: (30,3,-38.6..-44.6) ----------
 const cut=new T.Group();cut.position.set(30,3,-41);G.add(cut);
 const pane=(w,h,t,m,z)=>box(cut,m,[0,0,z],[w,h,t]);
 pane(3.6,4.8,.2,M.outerPane,-3.4);
 // middle pane with hole (same construction as hero)
 const mid2=new T.Group();mid2.position.set(0,0,.6);cut.add(mid2);
 const seg2=(w,h,x,y)=>box(mid2,M.midPane,[x,y,0],[w,h,.14]);
 const H2=.3,HY=-1.9;
 seg2(3.6,4.8/2-(HY+H2),0,(4.8/2+(HY+H2))/2);
 seg2(3.6/2-H2,2*H2,-(3.6/4+H2/2),HY);
 seg2(3.6/2-H2,2*H2,(3.6/4+H2/2),HY);
 seg2(3.6,(HY-H2)-(-4.8/2),0,((HY-H2)+(-4.8/2))/2);
 const tube2=mesh(mid2,new T.CylinderGeometry(.3,.3,.4,20,1,true),M.holeDark,[0,-1.9,0]);tube2.rotation.x=Math.PI/2;
 const rim2=mesh(mid2,new T.TorusGeometry(.36,.05,10,26),M.holeRim,[0,-1.9,-.18]);
 batch(mid2);
 pane(3.3,4.4,.08,M.scratchPane,3.6);
 for(const[z,w2,h2]of[[-3.4,4.0,5.2],[.6,3.8,5.0],[3.6,3.6,4.8]]){const g=.3; // rubber gasket = perimeter frame, glass stays open
  box(cut,M.rubber,[0,h2/2-g/2,z],[w2,g,.24]);box(cut,M.rubber,[0,-h2/2+g/2,z],[w2,g,.24]);
  box(cut,M.rubber,[w2/2-g/2,0,z],[g,h2-2*g,.24]);box(cut,M.rubber,[-w2/2+g/2,0,z],[g,h2-2*g,.24]);}
 for(const[x,y,w,h]of[[0,2.625,4.3,.35],[0,-2.625,4.3,.35],[1.975,0,.35,4.9],[-1.975,0,.35,4.9]])box(cut,M.alum,[x,y,-.1],[w,h,.14]); // fuselage frame ring (open)box(cut,M.alum,[0,2.86,-.1],[4.5,.14,4.9]);
 // pressure arrows: cabin side dense red pointing out (+z beyond inner pane),
 // outside sparse cyan pointing in
 const cabArrows=arrowRow(cut,'#e0573f',[[-1.3,-1.3,5.7,-1.3,-1.3,3.9],[1.3,-1.0,5.7,1.3,-1.0,3.9],[-1.2,1.6,5.7,-1.2,1.6,3.9],[1.2,1.8,5.7,1.2,1.8,3.9]],.11); // cabin side, off the hole sight-line
 const outArrows=arrowRow(cut,'#6fd6e8',[[-1.1,-1.4,-5.6,-1.1,-1.4,-3.6],[.9,1.4,-5.6,.9,1.4,-3.6],[.2,-2.0,-5.4,.2,-2.0,-3.4]],.11);
 // airflow: gap -> bleed hole -> cabin side (looping stream)
 const flow=particleFlow(cut,26,[[0,-1.9,.9],[0,-1.9,.2],[0,-1.9,-.1],[.3,-1.35,.3],[.5,-.6,1.2],[.6,.4,2.2],[.6,1.2,3.2]],.10,.07,.10);
 // moisture: fog cluster in the gap + droplets on panes
 const fog=new T.Group();cut.add(fog);
 const fogM=M.mist;for(let i=0;i<14;i++)ball(fog,fogM,[Math.sin(i*2.4)*1.1,(i%5-2)*.6,-1.4+((i*13)%10)*.06],[.42,.3,.3]);
 const dropM=new T.MeshPhysicalMaterial({color:0xcfe6ef,roughness:.15,transparent:true,opacity:.75});
 for(let i=0;i<8;i++){const d=ball(cut,dropM,[Math.sin(i*3.7)*1.3,-1.1+(i%4)*.5,-3.28],[.05,.07,.05]);d.userData.drop=i;}
 label(cut,'OUTER PANE',[0,2.72,-3.4],.62);
 label(cut,'MIDDLE PANE',[0,2.72,.6],.62);
 label(cut,'BLEED HOLE',[1.65,-2.5,.6],.5,'#ffd9a8');
 label(cut,'INNER PANE',[0,2.52,3.6],.56);
 label(cut,'CABIN AIR — HIGH PRESSURE',[0,-2.9,4.2],.6,'#ffb49d');
 label(cut,'THIN OUTSIDE AIR',[0,-2.9,-5.0],.6,'#9fdcec');
 // ---------- SKY: a model airliner climbing above the cloud deck ----------
 const sky=new T.Group();sky.position.set(10,20,-68);G.add(sky);
 const model=airliner(sky,{gear:false});model.scale.setScalar(.32);model.position.y=-HERO.cy*.32;
 // lit cabin windows (warm) on both sides: comfortable cabin inside
 const lit=new T.Group();sky.add(lit);
 for(const side of[-1,1])for(const x of[-13,-10.6,-8.2,-5.8,-3.4,-1,1.4,3.8,6.2,8.6,11,13.4])box(lit,M.lampOn,[x*.32,0,side*2.49],[.3,.26,.012]);
 batch(lit);
 const skyArrows=arrowRow(sky,'#e0573f',[[-6,.15,2.7,-6,.15,4.5],[-2,.15,2.7,-2,.15,4.5],[2,.15,2.7,2,.15,4.5],[6,.15,2.7,6,.15,4.5],[-3,2.6,.6,-3,4.2,.6],[3,2.6,.6,3,4.2,.6]],.12);
 // thin outside air: a few sparse molecules drifting aft
 const thin=new T.Group();sky.add(thin);
 const molM=new T.MeshBasicMaterial({color:0x9fe7f4});
 for(let i=0;i<16;i++){const o=ball(thin,molM,[0,0,0],[.16,.16,.16]);o.userData.mol=[Math.sin(i*12.9898)*.5+.5,((i*7)%11)/11,i%2?1:-1];}
 const skyLabels=[label(sky,'CABIN · COMFORTABLE PRESSURE',[0,3.4,2.9],.42,'#ffd2a3'),label(sky,'THIN AIR OUTSIDE',[1.5,-3.2,5.4],.5,'#9fe7f4')];
 const alt=['10,000 FT','24,000 FT','36,000 FT'].map(s=>label(sky,s,[-6.6,5.6,2.2],.55,'#f5e5c6'));
 // cloud deck below the climbing model (soft puffs), plus a few loose puffs
 const deck=new T.Group();G.add(deck);
 for(let i=0;i<46;i++){const x=-70+((i*67)%200),z=-76-((i*37)%70),y=1+((i*13)%5);cloud(deck,[x,y,z],3.4+((i*7)%4)*.6);}
 const puffs=[];for(let i=0;i<7;i++){const c2=cloud(deck,[-42+i*17,10+((i*13)%5),-96-((i*29)%30)],2.6+((i*7)%3)*.5);puffs.push(c2);}
 batch(deck);
 // ---------- MYTH CARDS east of the cutaway: mistake / crack / cooling ----------
 const myth=new T.Group();myth.position.set(46,0,-41);G.add(myth);
 const cardS=new T.Group();myth.add(cardS);
 const stamps=[];
 [['MISTAKE?',6.6],['A CRACK?',4.0],['COOLING VENT?',1.4]].forEach(([text,y],k)=>{
  box(cardS,M.trimDark,[0,y,0],[3.6,2.3,.16]);
  for(const[x2,y2,w,h]of[[0,1.12,3.7,.08],[0,-1.12,3.7,.08],[1.82,0,.08,2.3],[-1.82,0,.08,2.3]])box(cardS,M.alum,[x2,y+y2,.05],[w,h,.1]);
  const ix=-1.05;
  if(k<2){ // mini window (frame + pane + bleed hole)
   for(const[x2,y2,w,h]of[[0,.62,1.0,.12],[0,-.62,1.0,.12],[.44,0,.12,1.36],[-.44,0,.12,1.36]])box(cardS,M.alum,[ix+x2,y+y2,.12],[w,h,.08]);
   box(cardS,M.midPane,[ix,y,.11],[.8,1.14,.04]);
   ball(cardS,M.holeDark,[ix,y-.33,.14],[.07,.07,.02]);
   if(k===1)for(const[x2,y2,r,l]of[[-.12,.3,.9,.42],[.06,.06,-.6,.36],[-.08,-.18,1.1,.3],[.16,.36,-.3,.3]]){const c=box(cardS,M.rubber,[ix+x2,y+y2,.15],[l,.035,.02]);c.rotation.z=r;}
  }else{ // snowflake
   for(const r of[0,Math.PI/3,-Math.PI/3]){const b=box(cardS,M.cyan,[ix,y,.12],[1.1,.08,.04]);b.rotation.z=r;}
   ball(cardS,M.cyan,[ix,y,.13],[.13,.13,.04]);
  }
  label(myth,text,[.62,y,.12],.66);
  const st=new T.Group();st.position.set(0,y,.3);myth.add(st);
  for(const r of[Math.PI/5.2,-Math.PI/5.2]){const b=box(st,M.xRed,[0,0,0],[3.3,.2,.04]);b.rotation.z=r;}
  stamps.push(st);
 });
 batch(cardS);
 label(myth,'NONE OF THESE',[0,8.35,.1],.46,'#ffb49d');
 // ---------- fx + update ----------
 const fx={flow,fog,cabArrows,outArrows,skyArrows,thin,deck,puffs,hero:hw,cut,sky,myth,land:world.land};
 function update(t,ru,{shot}={}){const sc=shot&&shot.scene||'';const ph=shot?shot.phrase:-1;
  world.update(t);cab.update(t,sc,ph);
  flow.update(t);
  const pulse=.62+.38*Math.sin(t*2.3);cabArrows.children.forEach(a=>{a.scale.setScalar(.9+.25*pulse);});
  const slow=.6+.4*Math.sin(t*1.5+1.2);outArrows.children.forEach(a=>{a.scale.setScalar(.85+.2*slow);});
  skyArrows.children.forEach(a=>{a.scale.setScalar(.95+.2*Math.sin(t*2.0));});
  // moisture: fog swells in 'mist' scenes, thins elsewhere; drifts as pure time
  const target=(sc==='mist')?.5:(sc==='hole'||sc==='cutaway')?.18:.05;
  fog.children.forEach((b,i)=>{const u=(t*.14+i*.11)%1;const grow=target*(0.65+.55*Math.sin(u*Math.PI));
   b.scale.set(.42+grow,.3+grow*.7,.3+grow*.6);b.position.y=-1.4+Math.sin(u*Math.PI)*1.3+(i%3)*.2;
   b.material=fogM;});
  fogM.opacity=.12+target*.5;
  // drop streaks crawl on the outer pane in mist scenes
  fx.cut.traverse(o=>{if(o.userData.drop!==undefined){const u=(t*.05+o.userData.drop*.13)%1;o.position.y=-1.1-u*2.6;o.visible=sc==='mist'||sc==='cutaway';}});
  // sky: clouds drift aft; during the climb (phrases 10-11) the deck sinks
  const climb=clamp01((t-35.6)/7);
  deck.position.x=((t*.55)%80)-40;deck.position.z=Math.sin(t*.11)*4;deck.position.y=-climb*6;
  sky.position.y=20+Math.sin(t*.5)*.25;sky.rotation.z=.09+Math.sin(t*.33)*.012;
  alt.forEach((l,i)=>{l.visible=i===(t<37.3?0:t<39.2?1:2);});
  thin.children.forEach(o=>{const[a,b,s]=o.userData.mol;const u=((a-t*.045)%1+1)%1;
   o.position.set(-11+u*22,-2.4+b*7.4,s*(4.2+b*3.4));});
  // myth cards: each red X stamps on its spoken word, then holds
  stamps.forEach((st,k)=>{const s=clamp01((t-MYTH_AT[k])/.16);st.visible=s>0;st.scale.setScalar(Math.max(.001,(1.6-.6*s)*s));});
 }
 return{scene,update,fx};
}
