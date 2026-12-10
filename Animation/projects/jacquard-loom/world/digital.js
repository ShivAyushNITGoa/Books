// (1) The journey: a ribbon of punched cards streaming through the sky from the
// Lyon workshop to the London study ("this invention inspired something much
// bigger"). (2) The digital exhibit floating outside the study's east bay: a
// vertical line of descent - woven silk -> punched card -> program -> chip -
// joined by a glowing thread, ending on the follow card.
import{T,mat,mesh,box,ball,rod,plate,rr,batch}from'./geometry.js';
import{M,label,hash,swatchTexture,bigCardTexture,rowBits,codeTexture,chipTexture,boardTexture,cardMaterial}from'./palette.js';
import{smooth,clamp,plateau}from'./timing.js';
export const DIGITAL=[146,0,0];
export function buildJourney(G){
 const curve=new T.CatmullRomCurve3([[6.5,6.6,0],[18,13,-2],[40,20,-6],[60,22,-8],[80,20,-6],[102,13,-2],[113.5,6.6,0]].map(p=>new T.Vector3(...p)),false,'centripetal');
 const N=220,geo=new T.PlaneGeometry(1.8,.64),mats=[0,1,2,3].map(i=>{const m=cardMaterial(i*7+3,1e9),b=new T.MeshBasicMaterial({map:m.map,alphaTest:.5,side:T.DoubleSide,color:0xfff0d0});return b;});
 const groups=mats.map(m=>{const im=new T.InstancedMesh(geo,m,N/4);im.frustumCulled=false;G.add(im);return im;});
 const Mx=new T.Matrix4(),q=new T.Quaternion(),pos=new T.Vector3(),tan=new T.Vector3(),up=new T.Vector3(0,1,0),side=new T.Vector3(),S=new T.Vector3(1,1,1),B=new T.Matrix4();
 function update(t){const on=clamp((t-60.6)/1.0),flow=(t-60.6)*.018;
  for(let i=0;i<N;i++){let u=(((i/N+flow)%1)+1)%1;const vis=u<on*1.02;
   curve.getPointAt(u,pos);curve.getTangentAt(u,tan);side.crossVectors(tan,up).normalize();
   const wob=Math.sin(u*40+i)*.6;pos.addScaledVector(up,Math.sin(u*26+i*.7)*.5).addScaledVector(side,wob);
   const yv=new T.Vector3().crossVectors(side,tan).normalize(),zv=new T.Vector3().crossVectors(tan,yv);B.makeBasis(tan,yv,zv);q.setFromRotationMatrix(B);
   // R02: cards grow in at the flock's leading edge and shrink to nothing at both path ends (no pops, no wrap teleport)
   const s=smooth((on*1.02-u)/.035)*smooth(u/.03)*smooth((1-u)/.03);S.set(s,s,s);Mx.compose(pos,q,S);groups[i%4].setMatrixAt(Math.floor(i/4),Mx);}
  for(const g of groups)g.instanceMatrix.needsUpdate=true;}
 return{update,curve};}
export function buildDigital(G){
 const R=new T.Group();R.position.fromArray(DIGITAL);G.add(R);const st=new T.Group();R.add(st);
 // navy board with circuit traces, gold rim, slim stand
 const bt=boardTexture();bt.repeat.set(1,2);
 mesh(R,new T.PlaneGeometry(3.8,9.5),new T.MeshStandardMaterial({map:bt,color:0x6a8aa0,roughness:.8,metalness:.1}),[0,5.5,-.62]);
 plate(st,new T.MeshStandardMaterial({color:0x0b1830,roughness:.85}),rr(4.1,9.8,.3),[],.1,[0,5.5,-.7]);
 const rim=new T.MeshStandardMaterial({color:0xc99a45,roughness:.4,metalness:.7});
 for(const[x,y,w,h]of[[0,10.4,4.1,.06],[0,.6,4.1,.06],[-2.05,5.5,.06,9.8],[2.05,5.5,.06,9.8]])box(st,rim,[x,y,-.64],[w,h,.04]);
 box(st,M.timberDark,[0,.3,-.7],[.3,.6,.3]);box(st,M.timberDark,[0,.04,-.7],[1.6,.08,1.0]);
 batch(st);
 // 1. woven silk swatch (rose damask)
 const sw=mesh(R,new T.PlaneGeometry(1.7,1.2),new T.MeshStandardMaterial({map:swatchTexture(false,22,32),roughness:.7}),[0,8.55,-.5]);
 // 2. a big punched card (the same 2 x 16 holes the loom reads)
 const card=mesh(R,new T.PlaneGeometry(2.2,.79),new T.MeshStandardMaterial({map:bigCardTexture(rowBits(12,1e9)),alphaTest:.5,side:T.DoubleSide,roughness:.85}),[0,7.15,-.48]);
 // 3. the program (the loom's own rule written as code); revealed line by line
 const codeM=new T.MeshBasicMaterial({map:codeTexture(),transparent:true,toneMapped:false});
 const code=mesh(R,new T.PlaneGeometry(2.7,1.69),codeM,[0,5.55,-.46]);
 const mask=mesh(R,new T.PlaneGeometry(2.72,1.5),new T.MeshBasicMaterial({color:0x0b1830}),[0,5.5,-.44]);
 // 4. the chip on a little board, glowing
 const chipG=new T.Group();chipG.position.set(0,3.55,-.45);R.add(chipG);
 mesh(chipG,new T.PlaneGeometry(1.9,1.5),new T.MeshStandardMaterial({color:0x0e5a3e,roughness:.7}),[0,0,-.01]);
 const chip=mesh(chipG,new T.BoxGeometry(.95,.95,.12),[mat(0x20262e),mat(0x20262e),mat(0x20262e),mat(0x20262e),new T.MeshStandardMaterial({map:chipTexture(),roughness:.5,emissive:0x112233}),mat(0x20262e)],[0,0,.07]);
 for(let i=0;i<10;i++)for(const s of[-1,1]){box(chipG,M.brass,[-.42+i*.094,s*.55,.04],[.03,.16,.02]);box(chipG,M.brass,[s*.55,-.42+i*.094,.04],[.16,.03,.02]);}
 const glowM=new T.MeshBasicMaterial({color:0x55e0ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const glow=mesh(chipG,new T.CircleGeometry(.78,40),glowM,[0,0,-.005]);
 // the glowing thread: swatch -> card -> code -> chip, a light pulse running down it
 const pts=[[0,7.95,-.47],[0,7.6,-.47],[0,6.75,-.47],[0,6.4,-.45],[0,4.7,-.45],[0,4.2,-.44]].map(p=>new T.Vector3(...p));
 const tcurve=new T.CatmullRomCurve3(pts);const tube=mesh(R,new T.TubeGeometry(tcurve,40,.025,6),new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}));
 const pulses=[0,1,2].map(()=>mesh(R,new T.SphereGeometry(.07,12,8),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})));
 // labels
 const L={silk:label(R,'THREADS',[-1.25,9.25,-.44],.24,'#ffd27a'),cards:label(R,'PUNCHED CARDS',[0,7.75,-.4],.2,'#ffd27a'),code:label(R,'CODE',[-1.3,6.55,-.4],.24,'#7fe8ff'),chip:label(R,'MODERN COMPUTING',[0,4.45,-.38],.22,'#7fe8ff')};
 for(const k in L)L[k].material.toneMapped=false;
 const follow=label(R,'Follow AnimationJsx',[0,9.86,-.3],.42,'#ffffff','rgba(10,24,48,.9)');follow.material.toneMapped=false;
 // cards flying in from the study's bay and dissolving into the code panel
 const fly=[...Array(10)].map((_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(.5,.18),new T.MeshStandardMaterial({color:0xdcc38d,roughness:.8,transparent:true,emissive:0x000000}));R.add(m);return m;});
 const flyCurve=new T.CatmullRomCurve3([[-19,2.6,0],[-12,4.6,1.2],[-5,6.2,1.0],[-1.2,5.7,.2],[0,5.55,-.4]].map(p=>new T.Vector3(...p)));
 function update(t){
  const reveal=clamp((t-99.6)/2.6);mask.scale.y=1-reveal;mask.position.y=5.5-.75*reveal;mask.visible=reveal<1;
  const g=plateau(t,100.6,102.0,200,201);glowM.opacity=.22*g+.06*g*Math.sin(t*3.2);chip.material[4].emissive.setRGB(.05+.25*g,.12+.4*g,.2+.5*g);
  pulses.forEach((p,i)=>{const u=((t*.35+i/3)%1);tcurve.getPointAt(u,p.position);p.scale.setScalar((.8+.4*Math.sin(u*Math.PI))*smooth(u/.08)*smooth((1-u)/.08)*smooth((t-98.8)/.5));p.visible=t>98.8;});
  fly.forEach((m,i)=>{const t0=98.9+i*.32,u=clamp((t-t0)/1.7);m.visible=u>0&&u<1;if(!m.visible)return;const e=smooth(u);flyCurve.getPointAt(e,m.position);const grow=smooth(u/.12);
   m.rotation.set(.3*Math.sin(i+u*6),.4*Math.cos(i*1.3+u*5),(1-e)*1.2*Math.sin(i));const s=(1-.7*smooth((u-.6)/.4))*grow;m.scale.setScalar(Math.max(1e-3,s));
   m.material.color.setRGB(.86-.5*e,.76-.0*e,.55+.45*e);m.material.emissive.setRGB(0,.3*e,.45*e);m.material.opacity=1-smooth((u-.82)/.18);});
  const fa=plateau(t,108.4,108.9,300,301);follow.material.opacity=fa;follow.visible=fa>0;follow.scale.setScalar(.92+.08*fa);}
 return{group:R,update};}
