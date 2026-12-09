// Lyon silk workshop (~1804) with the hero Jacquard loom and Joseph-Marie
// Jacquard himself. The loom really weaves: card q on top of the cylinder is
// read by the pins, the harness lifts exactly the warp threads whose bits are
// holes, the shuttle passes, the beater packs the row and the cloth grows by
// that row. Cloth, cards and pins share timing.js, so all agree on every frame.
import{T,mat,mesh,box,ball,rod,batch,fin}from'./geometry.js';
import{M,C,label,hash,WEAVE,rowBits,fabricTexture,cardMaterial,cardHole,CARD}from'./palette.js';
import{pick,phases,SWAP_ROW,smooth,clamp,plateau}from'./timing.js';
import{cardChain}from'./chain.js';
import{character,SKINS}from'./characters.js';
// loom geometry (world units; the workshop floor is y=0, the loom centre x=0,z=0)
export const LOOM={x0:-.9,x1:.9,yWarp:1.02,zBack:-1.2,zHeddle:-.15,zFell:.6,headY:[3.25,4.35],chain:[1.3,4.0,-.1]};
const NW=WEAVE.cols,ROWLEN=(LOOM.x1-LOOM.x0)/NW; // square weave: one row = one thread spacing
export function buildLyon(G){
 const R=new T.Group();G.add(R);
 const stat=new T.Group();R.add(stat);
 // ---------------- the workshop room x[-7,7] z[-5,5], open to the south (+z)
 const wallM=M.plaster,beamM=M.timberDark,floorM=M.floor;
 box(stat,floorM,[0,-.05,0],[14.4,.1,10.4]);
 for(let i=0;i<24;i++)box(stat,M.timberDark,[-7+i*.6+.3,.002,0],[.012,.004,10.3]); // plank seams
 // back wall with two tall windows
 const W2=[[-3.4,1.6],[3.4,1.6]],wy0=1.3,wy1=4.3;
 const pieces=[[-7,-4.2],[-2.6,2.6],[4.2,7]];for(const[a,b]of pieces)box(stat,wallM,[(a+b)/2,2.8,-5],[b-a,5.6,.24]);
 for(const[cx,w]of W2){box(stat,wallM,[cx,wy0/2,-5],[w,wy0,.24]);box(stat,wallM,[cx,(wy1+5.6)/2,-5],[w,5.6-wy1,.24]);
  box(stat,M.timber,[cx,wy0-.05,-4.85],[w+.3,.1,.3]);for(const s of[-1,1])box(stat,M.timber,[cx+s*w/2,(wy0+wy1)/2,-5],[.1,wy1-wy0,.3]);box(stat,M.timber,[cx,wy1,-5],[w+.1,.1,.3]);
  box(stat,M.timber,[cx,(wy0+wy1)/2,-5],[.06,wy1-wy0,.1]);for(const y of[2.3,3.3])box(stat,M.timber,[cx,y,-5],[w,.06,.1]);}
 // west wall with a wide arched bay (the camera leaves through it)
 const bay=[-1.9,1.9],by0=.7,by1=4.5;
 box(stat,wallM,[-7,2.8,(-5+bay[0])/2],[.24,5.6,bay[0]+5]);box(stat,wallM,[-7,2.8,(5+bay[1])/2],[.24,5.6,5-bay[1]]);
 box(stat,wallM,[-7,by0/2,0],[.24,by0,bay[1]-bay[0]]);box(stat,wallM,[-7,(by1+5.6)/2,0],[.24,5.6-by1,bay[1]-bay[0]]);
 for(const s of[-1,1])box(stat,M.timber,[-7,(by0+by1)/2,s*1.9],[.36,by1-by0,.16]);box(stat,M.timber,[-7,by1,0],[.36,.16,4]);box(stat,M.timber,[-7,by0,0],[.4,.1,4]);
 // east wall + shelves of card decks and finished silk bolts
 box(stat,wallM,[7,2.8,0],[.24,5.6,10]);
 for(const y of[1.1,2.1,3.1])box(stat,M.timber,[6.6,y,-1],[.6,.06,5]);
 const boltCols=[0x9c2433,0x1f5f66,0xd8b25a,0x5a3a6a,0xf1e6cf,0x7a2230];
 for(let i=0;i<14;i++){const y=1.1+Math.floor(i/5)*1+.16,z=-3.2+(i%5)*1.05;const m=mesh(stat,new T.CylinderGeometry(.15,.15,.55,14),mat(boltCols[i%6],.8,0),[6.55,y,z]);m.rotation.x=Math.PI/2;m.rotation.z=Math.PI/2;}
 for(let i=0;i<7;i++)box(stat,mat(i%2?C.card:0xcdb27c,.9,0),[6.5,3.1+.1+i*.05,1.2+((i*7)%3)*.06],[.5,.04,.18]); // stacked card decks
 // timber posts + ceiling beams + roof (the room's ceiling)
 for(const x of[-7,7])for(const z of[-5,5])box(stat,beamM,[x,2.8,z],[.34,5.6,.34]);
 for(let i=0;i<6;i++)box(stat,beamM,[-6.25+i*2.5,5.45,0],[.22,.3,10.4]);
 box(stat,beamM,[0,5.5,5],[14.4,.4,.36]);box(stat,wallM,[0,5.9,5.05],[14.4,.8,.2]); // front lintel / facade band
 const roof=fin(stat,[[-5.6,0],[5.6,0],[0,3.4]],14.8,M.roof,[-7.4,5.62,0]);roof.rotation.y=Math.PI/2;
 for(const s of[-1,1]){const gable=fin(stat,[[-5.3,0],[5.3,0],[0,3.2]],.2,wallM,[s*7.0-.1,5.6,0]);gable.rotation.y=Math.PI/2;}
 // workbench with tools, a card-punching press and a candle, west of the loom
 box(stat,M.timber,[-4.6,.9,-3.3],[2.6,.1,1.1]);for(const sx of[-1,1])for(const sz of[-1,1])box(stat,M.timberDark,[-4.6+sx*1.15,.45,-3.3+sz*.45],[.1,.9,.1]);
 box(stat,M.iron,[-5.3,1.2,-3.3],[.5,.5,.5]);rod(stat,M.iron,[-5.3,1.45,-3.3],[-5.3,1.9,-3.3],.05);rod(stat,M.iron,[-5.6,1.9,-3.3],[-5,1.9,-3.3],.03);
 for(let i=0;i<5;i++)box(stat,mat(C.card,.9,0),[-4.3+i*.05,.97+i*.012,-3.2],[.56,.01,.2]);
 box(stat,mat(0xe8dcc4,.9,0),[-3.8,1.02,-3.5],[.06,.14,.06]);
 // a spare pattern drawing (mise-en-carte) pinned on the back wall
 // ---------------- the loom
 const loom=new T.Group();R.add(loom);const lst=new T.Group();loom.add(lst);
 const TM=M.timber,TD=M.timberDark;
 for(const x of[-1.55,1.55])for(const z of[-1.3,1.3])box(lst,TM,[x,1.6,z],[.14,3.2,.14]);
 for(const x of[-1.55,1.55]){box(lst,TM,[x,3.2,0],[.16,.16,2.76]);box(lst,TM,[x,.25,0],[.14,.12,2.7]);box(lst,TM,[x,1.9,0],[.12,.1,2.6]);}
 for(const z of[-1.3,1.3])box(lst,TM,[0,3.2,z],[3.26,.16,.16]);
 // back (warp) beam with the wound warp, breast beam, cloth roll
 const wb=mesh(lst,new T.CylinderGeometry(.15,.15,2.1,18),M.linen,[0,LOOM.yWarp-.2,LOOM.zBack-.02]);wb.rotation.z=Math.PI/2;
 box(lst,TD,[0,LOOM.yWarp-.04,1.32],[3.1,.12,.14]);
 const cr=mesh(lst,new T.CylinderGeometry(.13,.13,2.0,18),M.timberDark,[0,.5,1.22]);cr.rotation.z=Math.PI/2;
 // bench and treadle
 box(lst,TM,[0,.62,2.05],[1.6,.08,.4]);for(const s of[-1,1])box(lst,TD,[s*.7,.31,2.05],[.08,.62,.34]);
 box(lst,TD,[0,.12,1.0],[.5,.05,1.2]);
 // comber board (perforated board the harness cords pass through)
 box(lst,TM,[0,2.55,LOOM.zHeddle],[2.0,.05,.36]);
 for(const x of[-1,1])box(lst,TD,[x*1.05,2.9,LOOM.zHeddle],[.08,.75,.08]);
 // the Jacquard head
 const hy=(LOOM.headY[0]+LOOM.headY[1])/2,hz=-.1;
 box(lst,mat(0x6a3f24,.7,.02),[0,hy,hz],[2.0,1.1,1.0]);
 box(lst,TD,[0,LOOM.headY[1]+.04,hz],[2.12,.08,1.12]);box(lst,TD,[0,LOOM.headY[0]-.03,hz],[2.12,.06,1.12]);
 for(const x of[-1,1])for(const z of[-1,1])box(lst,M.brass,[x*.98,hy,hz+z*.48],[.06,1.12,.06]);
 box(lst,M.brass,[0,hy+.12,hz+.505],[.9,.22,.02]);
 // griffe lever arm on top (rocks with every pick)
 const lever=new T.Group();lever.position.set(-.7,LOOM.headY[1]+.1,hz);loom.add(lever);
 box(lever,M.iron,[.7,0,0],[1.5,.06,.08]);ball(lever,M.brass,[0,0,0],[.07,.07,.07]);
 rod(lst,M.iron,[-.7,LOOM.headY[1]+.1,hz],[-1.5,1.9,hz],.025); // treadle cord to the lever
 // reading box: pins above the card on the cylinder
 const[cx,cy,cz]=LOOM.chain,cl=CARD.len,cw=CARD.width,r=2*cl/Math.PI;
 const pinBox=new T.Group();loom.add(pinBox);
 box(lst,M.brass,[cx,cy+r+.27,cz],[.24,.2,cw+.08]);box(lst,TD,[cx-.2,cy+r+.27,cz],[.2,.24,.7]);
 box(lst,TD,[(1+cx-.1)/2,cy+r+.27,cz],[cx-.1-1+.02,.12,.3]);
 const pins=[],pinG=new T.CylinderGeometry(.0085,.0085,.24,8),pinM=M.steel,goM=new T.MeshStandardMaterial({color:0x5fd38a,emissive:0x2fbf6a,emissiveIntensity:.9,roughness:.4}),noM=new T.MeshStandardMaterial({color:0xe0573f,emissive:0xc0392b,emissiveIntensity:.9,roughness:.4});
 for(let b=0;b<32;b++){const i=b%16,row=b>>4,h=cardHole(i,row);const p=new T.Mesh(pinG,pinM);
  p.userData.base=[cx+(h.v-.5)*cl,cy+r+.12+.12,cz+(h.u-.5)*cw];p.position.fromArray(p.userData.base);pinBox.add(p);pins.push(p);}
 const chain=cardChain(loom,{pos:[cx,cy,cz],count:17,cardLen:cl,width:cw,prismMat:M.iron,matFor:q=>cardMaterial(q,SWAP_ROW)});
 // brackets holding the cylinder
 for(const z of[-1,1])box(lst,M.iron,[(1+cx)/2,cy,cz+z*(cw/2+.09)],[cx-1+.04,.05,.04]);
 // ---- warp / harness / lingoes as dynamic line segments with vertex colours
 const segs=NW*4,lp=new Float32Array(segs*6),lc=new Float32Array(segs*6);
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(lp,3));lg.setAttribute('color',new T.BufferAttribute(lc,3));
 const lines=new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true}));lines.frustumCulled=false;loom.add(lines);
 const xs=[...Array(NW)].map((_,i)=>LOOM.x0+(i+.5)*ROWLEN);
 // heddle eyes (small brass beads that ride up and down) - one instanced mesh
 const eyes=new T.InstancedMesh(new T.SphereGeometry(.012,6,4),M.brass,NW);loom.add(eyes);
 const lingo=new T.InstancedMesh(new T.CylinderGeometry(.006,.006,.22,5),M.iron,NW);loom.add(lingo);
 // ---- woven cloth: fell -> breast beam -> down to the cloth roll, uv rows scroll with the pick count
 const fabTex=fabricTexture(SWAP_ROW);
 const path=[[LOOM.zFell,LOOM.yWarp],[1.25,LOOM.yWarp+.03],[1.36,LOOM.yWarp+.01],[1.4,LOOM.yWarp-.06],[1.38,.66],[1.34,.56]];
 const cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 const cg=new T.BufferGeometry(),cpos=[],cuv=[],cidx=[];
 path.forEach(([z,y],i)=>{for(const u of[0,1]){cpos.push(LOOM.x0+u*(LOOM.x1-LOOM.x0),y+.004,z);cuv.push(u,-cum[i]/ROWLEN/WEAVE.rows);}});
 for(let i=0;i<path.length-1;i++){const a=i*2;cidx.push(a,a+2,a+1,a+1,a+2,a+3);}
 cg.setAttribute('position',new T.Float32BufferAttribute(cpos,3));cg.setAttribute('uv',new T.Float32BufferAttribute(cuv,2));cg.setIndex(cidx);cg.computeVertexNormals();
 const cloth=new T.Mesh(cg,new T.MeshStandardMaterial({map:fabTex,roughness:.75,metalness:0,side:T.DoubleSide}));loom.add(cloth);
 // the wound cloth on the roll shows the older (rose) pattern
 const rollM=new T.MeshStandardMaterial({map:fabricTexture(1e9),roughness:.75,side:T.DoubleSide});rollM.map.repeat.set(1,.2);
 const roll=mesh(loom,new T.CylinderGeometry(.16,.16,1.8,24,1,true),rollM,[0,.5,1.22]);roll.rotation.z=Math.PI/2;
 // shuttle (with a weft bobbin) and its boxes; reed/beater frame
 const shuttle=new T.Group();loom.add(shuttle);
 const shG=new T.SphereGeometry(1,14,8);mesh(shuttle,shG,M.timberLight,[0,0,0],[.16,.022,.04]);for(const s of[-1,1])mesh(shuttle,new T.ConeGeometry(.02,.06,8),M.brass,[s*.18,0,0]).rotation.z=-s*Math.PI/2;
 mesh(shuttle,new T.CylinderGeometry(.012,.012,.12,8),mat(0xf6e4be,.8,0),[0,.012,0]).rotation.z=Math.PI/2;
 for(const s of[-1,1])box(lst,TD,[s*1.28,LOOM.yWarp-.03,.3],[.32,.06,.14]);
 const weftG=new T.BufferGeometry();weftG.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const weft=new T.Line(weftG,new T.LineBasicMaterial({color:0xf6e4be}));weft.frustumCulled=false;loom.add(weft);
 const beater=new T.Group();beater.position.set(0,2.0,.25);loom.add(beater);
 box(beater,TD,[0,-.96,0],[2.0,.06,.08]);box(beater,TD,[0,-.86,0],[2.0,.03,.03]);for(const s of[-1,1])box(beater,TD,[s*1.0,-.5,0],[.06,1.0,.06]);
 const reed=mesh(beater,new T.PlaneGeometry(1.86,.1),new T.MeshStandardMaterial({color:0xc9b48a,roughness:.5,metalness:.3,transparent:true,opacity:.55,side:T.DoubleSide}),[0,-.91,0]);
 batch(lst);batch(stat);
 // ---------------- the title, over the loom
 const title=new T.Group();title.position.set(0,4.72,1.5);R.add(title);
 const tc=document.createElement('canvas');tc.width=1024;tc.height=380;const tx=tc.getContext('2d');tx.textAlign='center';tx.textBaseline='middle';tx.font='800 84px Film';tx.lineJoin='round';
 for(const[s,y]of[['A machine that helped',120],['inspire computers?',250]]){tx.lineWidth=16;tx.strokeStyle='#2a1a12';tx.strokeText(s,512,y,980);tx.fillStyle='#ffd27a';tx.fillText(s,512,y,980);}
 const ttex=new T.CanvasTexture(tc);ttex.colorSpace=T.SRGBColorSpace;ttex.anisotropy=8;
 const tmat=new T.MeshBasicMaterial({map:ttex,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});const tplane=mesh(title,new T.PlaneGeometry(2.9,1.07),tmat);tplane.userData.screenText='A machine that helped inspire computers?';
 // ---------------- Joseph-Marie Jacquard
 const jac=character(R,{height:1,skin:SKINS[1],hair:{style:'crop',color:0xa49d92},brows:'arch',iris:0x4a3a2c,mouth:'smile',cheeks:true,
  outfit:{jacket:0x3b2f45,sleeve:0x3b2f45,pants:0x2f2a28,shoes:0x1d1816,vest:false,tie:true}});
 jac.root.position.set(-2.35,0,1.0);jac.root.rotation.y=.75;
 // white cravat + coat tails (1800s), sideburns
 const cravat=box(jac.head.parent,mat(0xf3eee2,.8,0),[0,1.34,.17],[.16,.1,.08]);
 for(const s of[-1,1])box(jac.head.parent,mat(0x3b2f45),[s*.09,.78,-.16],[.12,.36,.05]);
 for(const s of[-1,1])box(jac.head,mat(0xa49d92),[s*.29,-.02,.08],[.04,.14,.08]);
 const jshadow=mesh(R,new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22,depthWrite:false}),[-2.35,.012,1.0]);jshadow.rotation.x=-Math.PI/2;
 const lshadow=mesh(R,new T.PlaneGeometry(3.6,3.0),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.16,depthWrite:false}),[0,.011,.1]);lshadow.rotation.x=-Math.PI/2;
 // warm light in the room (daylight comes in through the open front)
 const lamp=new T.PointLight(0xffd8a0,9,16,1.6);lamp.position.set(-1.5,4.6,2.6);R.add(lamp);
 // ---------------- update
 const col={warp:[.94,.89,.78],up:[1,.78,.3],down:[.55,.5,.44],cord:[.80,.72,.56],cordUp:[1,.8,.32],ling:[.4,.4,.42]};
 const Mx=new T.Matrix4(),Q0=new T.Quaternion();
 function setSeg(k,a,b,ca,cb){lp.set(a,k*6);lp.set(b,k*6+3);lc.set(ca,k*6);lc.set(cb||ca,k*6+3);}
 function update(t,sc){
  const p=pick(t),P=phases(p),row=P.k,bits=rowBits(row,SWAP_ROW);
  const hl=sc==='threads'?1:0,pinHL=sc==='cards'||sc==='head';
  const lift=.15*P.shed,sink=.05*P.shed;
  let k=0;
  for(let i=0;i<NW;i++){const up=bits[i%32],x=xs[i],yh=LOOM.yWarp+(up?lift:-sink);
   const cw0=hl&&up&&P.shed>.3?col.up:col.warp,cc=hl?(up?col.cordUp:[.62,.56,.46]):col.cord;
   setSeg(k++,[x,LOOM.yWarp-.05,LOOM.zBack],[x,yh,LOOM.zHeddle],col.warp,cw0);
   setSeg(k++,[x,yh,LOOM.zHeddle],[x,LOOM.yWarp,LOOM.zFell],cw0,col.warp);
   setSeg(k++,[x,yh+.02,LOOM.zHeddle],[x,LOOM.headY[0]-.02,LOOM.zHeddle+.06],cc);
   setSeg(k++,[x,yh-.02,LOOM.zHeddle],[x,yh-.42,LOOM.zHeddle],col.ling);
   Mx.makeTranslation(x,yh,LOOM.zHeddle);eyes.setMatrixAt(i,Mx);Mx.makeTranslation(x,yh-.53,LOOM.zHeddle);lingo.setMatrixAt(i,Mx);}
  lg.attributes.position.needsUpdate=true;lg.attributes.color.needsUpdate=true;eyes.instanceMatrix.needsUpdate=true;lingo.instanceMatrix.needsUpdate=true;
  // pins: all descend while pressing; pins over a hole pass through, the others are stopped by the card and pushed back up
  for(let b=0;b<32;b++){const pn=pins[b],[bx,by,bz]=pn.userData.base,hole=bits[b];
   const d=P.press*(hole?.19:.115),push=0;pn.position.set(bx,by-d+push,bz);
   pn.material=pinHL&&P.press>.2?(hole?goM:noM):pinM;}
  chain.update(P.step);
  lever.rotation.z=-.12*P.shed;
  // cloth rows scroll: the fell is always the row being woven
  fabTex.offset.y=(p+WEAVE.pre)/WEAVE.rows;
  // shuttle across the open shed, alternating direction
  const sx=P.dir*(-1.28+2.56*P.shuttle);shuttle.position.set(sx,LOOM.yWarp+.012,.3);shuttle.visible=true;
  const wp=weftG.attributes.position.array;const edge=P.dir>0?LOOM.x0:LOOM.x1;wp.set([edge,LOOM.yWarp,LOOM.zFell-.01,clamp(sx,LOOM.x0,LOOM.x1),LOOM.yWarp+.01,.3]);weftG.attributes.position.needsUpdate=true;
  beater.rotation.x=.08-.14*P.beat;
  // Jacquard's acting: points at the loom while he is introduced, nods at "pretty clever"
  const pointing=plateau(t,11.6,12.2,15.6,16.2)>.5||plateau(t,59.7,60.0,61.0,61.3)>.5;
  jac.update(t,{pose:pointing?'point':null,look:-.35+.25*plateau(t,9,9.6,11.4,12),nod:.12*Math.sin(Math.PI*clamp((t-60)/.6))*(t>60&&t<60.6?1:0)});
  const ta=plateau(t,4.75,5.25,8.4,8.85);tmat.opacity=ta;title.visible=ta>0;title.position.y=4.72+.08*(1-ta);}
 return{update,loom,jac,chain,pins,cloth,title,shuttle};}
