/**
 * Shared props for the documentary: procedural textures, gears that really mesh,
 * lathe-turned pottery, an abacus. Pure functions of time, no state between frames.
 */
import * as THREE from '../../engine/vendor/three.module.js';

export const TAU=Math.PI*2;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ease=k=>{k=clamp(k);return k*k*(3-2*k);};
export const seg=(t,a,b)=>clamp((t-a)/(b-a));
export function rng(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* ------------------------------------------------------------ textures */
export function canvasTexture(w,h,draw,{repeat=null,srgb=true,aniso=8}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  return t;
}
const noise=(r,g,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(0,0,0,${(r()*a).toFixed(3)})`;g.fillRect(r()*1e4%g.canvas.width,r()*1e4%g.canvas.height,1+r()*3,1+r()*3);}};
export function stoneTexture({base='#c8b894',seed=3,block=[4,6],repeat=[1,1]}={}){
  return canvasTexture(1024,1024,(g,w,h)=>{
    const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);
    const bw=w/block[0],bh=h/block[1];
    for(let y=0;y<block[1];y++)for(let x=-1;x<block[0];x++){
      const off=(y%2)*bw/2,tone=r()*.18-.09;
      g.fillStyle=tone>0?`rgba(255,244,220,${tone})`:`rgba(40,28,14,${-tone})`;g.fillRect(x*bw+off,y*bh,bw,bh);
      g.strokeStyle='rgba(60,46,28,.55)';g.lineWidth=5;g.strokeRect(x*bw+off+2,y*bh+2,bw-4,bh-4);
    }
    for(let i=0;i<9000;i++){g.fillStyle=`rgba(${r()<.5?'30,22,10':'255,250,235'},${(r()*.09).toFixed(3)})`;g.fillRect(r()*w,r()*h,1+r()*4,1+r()*4);}
  },{repeat});
}
export function paverTexture({base='#b9a47c',seed=8,repeat=[8,8]}={}){
  return canvasTexture(1024,1024,(g,w,h)=>{
    const r=rng(seed);g.fillStyle='#6e5d42';g.fillRect(0,0,w,h);
    for(let y=0;y<14;y++)for(let x=0;x<14;x++){
      const cx=(x+.5+(y%2)*.5)*w/14,cy=(y+.5)*h/14,k=r()*.3-.15;
      g.fillStyle=`rgb(${Math.round(185+k*120)},${Math.round(164+k*110)},${Math.round(124+k*90)})`;
      g.beginPath();g.ellipse(cx,cy,w/30,h/32,r()*.4,0,TAU);g.fill();
    }
  },{repeat});
}
export function woodTexture({base='#6b4a2f',seed=5,repeat=[1,1],plank=false}={}){
  return canvasTexture(1024,1024,(g,w,h)=>{
    const r=rng(seed);g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){g.strokeStyle=`rgba(${r()<.5?'25,14,6':'160,110,66'},${(.05+r()*.1).toFixed(3)})`;g.lineWidth=1+r()*3;
      g.beginPath();const y=r()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=64)g.lineTo(x,y+Math.sin(x*.01+i)*6*r());g.stroke();}
    if(plank){g.strokeStyle='rgba(20,12,6,.7)';g.lineWidth=5;for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,i*h/5);g.lineTo(w,i*h/5);g.stroke();}}
  },{repeat});
}
export function stripeTexture(a='#c5543b',b='#efe0c0',n=8){
  return canvasTexture(512,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(i*w/n,0,w/n+1,h);}},{repeat:[1,1]});
}
/** Metal helpers */
export const bronze=(extra={})=>new THREE.MeshStandardMaterial({color:'#b48a52',metalness:1,roughness:.34,...extra});
export const aged=(extra={})=>new THREE.MeshStandardMaterial({color:'#7d6a3e',metalness:.9,roughness:.55,...extra});
export const brass=(extra={})=>new THREE.MeshStandardMaterial({color:'#d3a84b',metalness:1,roughness:.28,...extra});
export const std=(color,rough=.8,metal=0,extra={})=>new THREE.MeshStandardMaterial({color:extra.map?0xffffff:color,roughness:rough,metalness:metal,...extra});

/* ------------------------------------------------------------ gears */
/** Gear outline: tooth 0 is centred on angle 0. Optional spokes cut through the web. */
export function gearGeometry({teeth=24,radius=.03,depth=null,thickness=.004,hole=null,spokes=0,bevel=true}={}){
  const tooth=depth??radius*TAU/teeth*.38,ro=radius+tooth*.5,ri=radius-tooth*.5;
  const shape=new THREE.Shape(),pts=[];
  for(let i=0;i<teeth;i++){
    const a=i/teeth*TAU;
    const f=[[-.50,ri],[-.27,ri],[-.17,ro],[.17,ro],[.27,ri],[.50,ri]];
    for(const [k,rr] of f){const ang=a+k*TAU/teeth;pts.push([Math.cos(ang)*rr,Math.sin(ang)*rr]);}
  }
  shape.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)shape.lineTo(pts[i][0],pts[i][1]);shape.closePath();
  const hr=hole??radius*.1;
  const h=new THREE.Path();h.absarc(0,0,hr,0,TAU,true);shape.holes.push(h);
  if(spokes>0&&radius>.02){
    const rIn=Math.max(hr*2.2,radius*.28),rOut=radius*.8,span=TAU/spokes*.62;
    for(let i=0;i<spokes;i++){
      const a0=i/spokes*TAU+(TAU/spokes-span)/2,p=new THREE.Path();
      p.absarc(0,0,rOut,a0,a0+span,false);p.absarc(0,0,rIn,a0+span,a0,true);p.closePath();shape.holes.push(p);
    }
  }
  const g=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:bevel,bevelThickness:thickness*.18,bevelSize:thickness*.16,bevelSegments:1,curveSegments:6});
  g.translate(0,0,-thickness/2);g.computeVertexNormals();return g;
}
/**
 * Build a train of meshing gears. Each spec: {id,teeth,radius?,parent?,angle?,layer,ride?}
 * ride: id of a gear on the same shaft (moves together). All motion is driven by
 * train.update(angle) where angle is the first gear's absolute rotation in radians.
 */
export function createGearTrain(specs,{module:mod=.00085,thickness=.004,material=bronze(),spokesAbove=26}={}){
  const group=new THREE.Group(),byId={};
  for(const s of specs){
    const g={...s,radius:s.radius??s.teeth*mod,omega:1,theta0:0,pos:new THREE.Vector3()};
    byId[s.id]=g;
    if(!s.parent&&!s.ride){g.pos.set(s.x??0,s.y??0,s.layer*thickness*1.7);g.omega=s.omega??1;g.theta0=s.theta0??0;}
    else if(s.ride){const r=byId[s.ride];g.pos.set(r.pos.x,r.pos.y,s.layer*thickness*1.7);g.omega=r.omega;g.theta0=r.theta0+(s.phase??0);}
    else{
      const p=byId[s.parent],phi=(s.angle??0)*Math.PI/180,dist=p.radius+g.radius;
      g.pos.set(p.pos.x+Math.cos(phi)*dist,p.pos.y+Math.sin(phi)*dist,s.layer*thickness*1.7);
      g.omega=-p.omega*p.teeth/g.teeth;
      const sp=((phi-p.theta0)*p.teeth/TAU)%1;                 // parent tooth coordinate at the contact
      const c0=.5-sp;g.theta0=(phi+Math.PI)-c0*TAU/g.teeth;
    }
    const geo=gearGeometry({teeth:g.teeth,radius:g.radius,thickness,spokes:g.teeth>=spokesAbove?Math.min(6,Math.floor(g.teeth/9)):0});
    g.mesh=new THREE.Mesh(geo,s.material||material);g.mesh.castShadow=g.mesh.receiveShadow=true;
    g.mesh.position.copy(g.pos);group.add(g.mesh);
  }
  return{group,gears:byId,update(angle){for(const g of Object.values(byId))g.mesh.rotation.z=g.theta0+g.omega*angle;}};
}

/* ------------------------------------------------------------ pottery, baskets, simple props */
export function lathe(profile,{segments=28,material}={}){
  const pts=profile.map(([r,y])=>new THREE.Vector2(r,y));
  const m=new THREE.Mesh(new THREE.LatheGeometry(pts,segments),material||std('#b8663a',.7));m.castShadow=m.receiveShadow=true;return m;
}
export function amphora({height=1,color='#b8663a',seed=1}={}){
  const g=new THREE.Group(),h=height;
  const body=lathe([[0,0],[.06,.02],[.19,.2],[.26,.46],[.2,.74],[.1,.86],[.07,.95],[.09,1.0],[.075,1.03]].map(([r,y])=>[r*h,y*h]),{material:std(color,.72)});
  g.add(body);
  for(const s of [-1,1]){const handle=new THREE.Mesh(new THREE.TorusGeometry(.09*h,.014*h,6,12,Math.PI),std(color,.72));handle.position.set(s*.075*h,.9*h,0);handle.rotation.set(0,0,s>0?-Math.PI/2:Math.PI/2);handle.castShadow=true;g.add(handle);}
  const band=new THREE.Mesh(new THREE.TorusGeometry(.25*h,.008*h,6,28),std('#3a2416',.8));band.rotation.x=Math.PI/2;band.position.y=.47*h;g.add(band);
  return g;
}
export function grainBasket({radius=.5,height=.45,grain='#d8b24c',seed=2}={}){
  const g=new THREE.Group(),r=rng(seed);
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius*.82,height,24,1,true),std('#8a6a3f',.9,0,{side:THREE.DoubleSide,map:woodTexture({base:'#8a6a3f',repeat:[3,1]})}));
  wall.position.y=height/2;wall.castShadow=wall.receiveShadow=true;g.add(wall);
  const mound=new THREE.Mesh(new THREE.SphereGeometry(radius*.98,24,10,0,TAU,0,Math.PI/2.6),std(grain,.95));
  mound.scale.y=.55;mound.position.y=height*.92;mound.castShadow=true;g.add(mound);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(radius,.02,6,28),std('#6d5230',.9));rim.rotation.x=Math.PI/2;rim.position.y=height;g.add(rim);
  return g;
}
export function sack({color='#cdb98a',scale=1}={}){
  const m=new THREE.Mesh(new THREE.SphereGeometry(.3,18,14),std(color,.95));m.scale.set(1,1.25,.85);m.position.y=.34;m.castShadow=m.receiveShadow=true;
  const tie=new THREE.Mesh(new THREE.TorusGeometry(.1,.018,6,12),std('#6d5230',.9));tie.rotation.x=Math.PI/2;tie.position.y=.62;
  const g=new THREE.Group();g.add(m,tie);g.scale.setScalar(scale);return g;
}
export function box(w,h,d,material,x=0,y=0,z=0,{cast=true,receive=true}={}){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=receive;return m;
}
export function cyl(rt,rb,h,material,x=0,y=0,z=0,seg=20){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;
}
export function glowSprite(color,size,opacity=1){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity}));
  s.scale.set(size,size,1);return s;
}

/* ------------------------------------------------------------ abacus */
/**
 * Row abacus. rows[i] is a rod holding `beadsPerRow` beads. A bead is "counted"
 * when it sits on the right side. setValues(array) positions every bead; values
 * may be fractional so beads can slide smoothly between whole counts.
 */
export function createAbacus({rows=5,beadsPerRow=10,width=1.5,rowGap=.17,scale=1}={}){
  const root=new THREE.Group(),wood=std('#7a4f2e',.62,0,{map:woodTexture({base:'#7a4f2e',repeat:[2,1]})}),dark=std('#3e2616',.7);
  const h=(rows-1)*rowGap+.3;
  root.add(box(width+.18,.06,.2,wood,0,h/2+.04,0),box(width+.18,.06,.2,wood,0,-h/2-.04+0,0));
  const topY=(rows-1)*rowGap/2,botY=-topY;
  root.children[0].position.y=topY+.14;root.children[1].position.y=botY-.14;
  for(const s of [-1,1])root.add(box(.07,h+.14,.2,wood,s*(width/2+.06),0,0));
  const beads=[],palette=['#d9503b','#e6b44a','#3d7fb5','#6aa84f','#8e5bb0','#d9503b'];
  const geo=new THREE.SphereGeometry(.07,20,14);geo.scale(1,.78,1);
  const usable=width-.12,step=usable/(beadsPerRow+1);
  for(let i=0;i<rows;i++){
    const y=topY-i*rowGap;
    const rod=cyl(.009,.009,width+.02,std('#b48a52',.3,1),0,y,0,10);rod.rotation.z=Math.PI/2;root.add(rod);
    const mat=std(palette[i%palette.length],.35,0);
    const row=[];
    for(let j=0;j<beadsPerRow;j++){const b=new THREE.Mesh(geo,mat);b.castShadow=b.receiveShadow=true;b.position.y=y;root.add(b);row.push(b);}
    beads.push({y,row});
  }
  const xLeft=-width/2+.06+.05,xRight=width/2-.06-.05;
  function setValues(values){
    for(let i=0;i<rows;i++){
      const v=clamp(values[i]??0,0,beadsPerRow),{row,y}=beads[i];
      for(let j=0;j<beadsPerRow;j++){
        // bead j is counted once value passes j+1; fractional values slide the leading bead
        const k=clamp(v-j,0,1),kk=ease(k);
        const left=xLeft+j*step*.82,right=xRight-(beadsPerRow-1-j)*step*.82;
        row[j].position.x=lerp(left,right,kk);row[j].position.y=y;
      }
    }
  }
  setValues([]);
  root.scale.setScalar(scale);
  return{root,setValues,rows,beadsPerRow,height:h};
}
