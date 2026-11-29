// Local orthographic 3D geometry projected into the native Canvas path contract.
// 2.5D output: real XYZ vertices, normals, face lighting and painter visibility;
// not a WebGL/ray-traced/PBR renderer. Deterministic at every absolute frame.
import {polygon,seg} from './drawing.js';
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const mul=(a,k)=>a.map(v=>v*k);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit=a=>mul(a,1/Math.max(1e-9,Math.hypot(...a)));
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const tint=(hex,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
export const M={ink:'#16313b',wall:'#cbbb9e',plaster:'#dfd0af',wood:'#926445',woodTop:'#bf9265',teal:'#467c7c',steel:'#7697a0',darkSteel:'#354e59',brass:'#d5ad69',paper:'#f5e9cc',rust:'#c86d4f',glass:'#9dc4bd',soil:'#907860',stone:'#b5a28a',night:'#102733',black:'#15252c'};
const light=unit([-.48,.77,.68]);
export class MeshPlate{
 constructor({cx=270,cy=708,scale=1,yaw=-.38,pitch=.36,plane=.65}={}){Object.assign(this,{cx,cy,scale,yaw,pitch,plane});this.faces=[];this.lines=[];this.layerBias=0;this.metrics={solidFaces:0,interiorFaces:0,depthMin:Infinity,depthMax:-Infinity};}
 view(v){const [x,y,z]=v,xx=x*Math.cos(this.yaw)+z*Math.sin(this.yaw),zz=z*Math.cos(this.yaw)-x*Math.sin(this.yaw);return [this.cx+xx*this.scale,this.cy+(-y*Math.cos(this.pitch)+zz*Math.sin(this.pitch))*this.scale,y*Math.sin(this.pitch)+zz*Math.cos(this.pitch)];}
 face(vertices,color,{normal,opacity=1,twoSided=false,interior=false}={}){
  const n=normal??unit(cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0])));
  const eye=[-Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch)];
  if(!twoSided&&dot(n,eye)<=.008)return;
  const projected=vertices.map(v=>this.view(v)),depth=projected.reduce((s,v)=>s+v[2],0)/projected.length;
  // Soft directional face light with a lifted ambient floor for dark metal detail.
  const lighting=.43+.57*Math.max(0,dot(n,light));
  this.faces.push({points:projected.map(v=>v.slice(0,2)),depth:depth+this.layerBias,color:tint(color,lighting),opacity});
  this.metrics.solidFaces++;if(interior)this.metrics.interiorFaces++;
  this.metrics.depthMin=Math.min(this.metrics.depthMin,...projected.map(v=>v[2]));this.metrics.depthMax=Math.max(this.metrics.depthMax,...projected.map(v=>v[2]));
 }
 background(fn,bias=-2000){const prior=this.layerBias;this.layerBias=bias;fn();this.layerBias=prior;}
 box(x,y,z,w,h,d,color=M.teal){
  // Base-centered in XZ; y is the actual support height, never screen coordinates.
  const l=x-w/2,r=x+w/2,b=y,t=y+h,f=z+d/2,k=z-d/2;
  for(const [v,n,c] of [
   [[[l,b,f],[r,b,f],[r,t,f],[l,t,f]],[0,0,1],color],
   [[[r,b,k],[l,b,k],[l,t,k],[r,t,k]],[0,0,-1],color],
   [[[r,b,f],[r,b,k],[r,t,k],[r,t,f]],[1,0,0],color],
   [[[l,b,k],[l,b,f],[l,t,f],[l,t,k]],[-1,0,0],color],
   [[[l,t,f],[r,t,f],[r,t,k],[l,t,k]],[0,1,0],tint(color,1.12)],
   [[[l,b,k],[r,b,k],[r,b,f],[l,b,f]],[0,-1,0],color]])this.face(v,c,{normal:n});
 }
 line(a,b,color=M.brass,width=1,opacity=1){this.lines.push({a:this.view(a),b:this.view(b),color,width,opacity});}
 cylinder(a,b,r,color=M.steel,n=12,{inner=0,start=0,end=Math.PI*2}={}){
  const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[1])<.8?[0,1,0]:[1,0,0])),v=unit(cross(axis,u));
  const vec=t=>add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));
  for(let i=0;i<n;i++){
   const t=start+(end-start)*i/n,t2=start+(end-start)*(i+1)/n,rad=vec((t+t2)/2),q=vec(t),q2=vec(t2);
   this.face([add(a,mul(q,r)),add(b,mul(q,r)),add(b,mul(q2,r)),add(a,mul(q2,r))],color,{normal:rad});
   if(inner){
    this.face([add(a,mul(q,inner)),add(a,mul(q2,inner)),add(b,mul(q2,inner)),add(b,mul(q,inner))],tint(color,.7),{normal:mul(rad,-1),interior:true});
    for(const [c,normal] of [[a,mul(axis,-1)],[b,axis]])this.face([add(c,mul(q,inner)),add(c,mul(q,r)),add(c,mul(q2,r)),add(c,mul(q2,inner))],M.brass,{normal});
   }
  }
  if(!inner)for(const [c,normal] of [[a,mul(axis,-1)],[b,axis]])this.face(Array.from({length:n},(_,i)=>add(c,mul(vec(start+(end-start)*i/n),r))),color,{normal});
  else if(end-start<Math.PI*1.999)for(const t of [start,end]){const q=vec(t);this.face([add(a,mul(q,inner)),add(b,mul(q,inner)),add(b,mul(q,r)),add(a,mul(q,r))],M.brass,{twoSided:true});}
 }
 sphere(x,y,z,r,color=M.paper){
  // Low-poly sculpted ellipse, not a flat disk: three latitude bands, eight sectors.
  const n=8,m=4;for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const at=(a,b)=>[x+r*Math.cos(b)*Math.cos(a),y+r*Math.sin(b),z+r*Math.cos(b)*Math.sin(a)];
   const a=i/n*Math.PI*2,b=-Math.PI/2+j/m*Math.PI,a2=(i+1)/n*Math.PI*2,b2=-Math.PI/2+(j+1)/m*Math.PI;
   const pts=[at(a,b),at(a2,b),at(a2,b2),at(a,b2)],normal=unit(sub(at((a+a2)/2,(b+b2)/2),[x,y,z]));this.face(pts,color,{normal});
  }
 }
 shadow(x,y,z,rx,rz,opacity=.14){
  this.face(Array.from({length:16},(_,i)=>[x+Math.cos(i*Math.PI/8)*rx,y+.05,z+Math.sin(i*Math.PI/8)*rz]),M.black,{normal:[0,1,0],opacity});
 }
 render(){
  // Sort whole faces, not object submission order. Screen-title graphics are a later pass.
  this.faces.sort((a,b)=>a.depth-b.depth);
  for(const f of this.faces)polygon(f.points,f.color,this.plane,true,f.opacity);
  for(const l of this.lines)seg(l.a.slice(0,2),l.b.slice(0,2),l.color,l.width,this.plane,l.opacity);
  return {...this.metrics,faces:this.faces.length,lines:this.lines.length};
 }
}
export function boltRing(g,x,y,z,r=28){
 g.cylinder([x-4,y,z],[x+4,y,z],r,M.darkSteel,12,{inner:r*.66});
 for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;g.box(x+5,y+Math.sin(a)*r*.8,z+Math.cos(a)*r*.8,5,5,5,M.brass);}
}
export function letter(g,x,y,z,w=50){
 g.box(x,y,z,w,w*.62,3,M.paper);const zz=z+2.2;
 g.line([x-w*.48,y+w*.6,zz],[x,y+w*.28,zz],M.wood,1);g.line([x,y+w*.28,zz],[x+w*.48,y+w*.6,zz],M.wood,1);
 g.box(x+w*.31,y+w*.41,z+3,w*.14,w*.13,1,M.rust);
}
export function capsule(g,x,y,z,scale=1,{open=false,cut=false}={}){
 const l=108*scale,r=24*scale;g.shadow(x,y-r-6,z,l*.7,r*.8,.14);
 // Remove an upper-front wedge for the explanatory window; actual inside surfaces remain.
 if(cut){g.cylinder([x-l/2,y,z],[x+l/2,y,z],r,M.steel,9,{inner:r*.83,start:Math.PI*.15,end:Math.PI*1.55});for(let i=0;i<3;i++)g.box(x-21*scale+i*14*scale,y-4*scale,z+4*scale,11*scale,14*scale,26*scale,M.paper);}
 else g.cylinder([x-l/2,y,z],[x+l/2,y,z],r,M.steel,12);
 for(const dx of [-l*.37,l*.37]){g.cylinder([x+dx-4*scale,y,z],[x+dx+4*scale,y,z],r*1.07,M.brass,10);}
 if(open){g.cylinder([x+l*.7,y,z],[x+l*.79,y,z],r*1.04,M.brass,12);g.cylinder([x+l*.5-.4,y,z],[x+l*.5+.4,y,z],r*.8,M.ink,10);letter(g,x,y+r*.8,z,40*scale);}
 else{g.cylinder([x+l*.48,y,z],[x+l*.54,y,z],r*.98,M.darkSteel,12);g.box(x+l*.53,y-3*scale,z+r*.45,3*scale,7*scale,9*scale,M.brass);}
}
export function person(g,x,y,z,scale=1,reach=0){
 const s=scale;g.shadow(x,y,z,30*s,19*s,.15);
 for(const dx of [-12,12]){g.box(x+dx*s,y,z,13*s,63*s,15*s,M.ink);g.box(x+dx*s,y-1,z+8*s,16*s,9*s,28*s,M.black);}
 g.box(x,y+62*s,z,53*s,64*s,28*s,M.teal);g.box(x+17*s,y+62*s,z+15*s,13*s,64*s,2*s,M.darkSteel);g.box(x-10*s,y+79*s,z+15*s,14*s,15*s,2*s,M.brass);
 g.cylinder([x-23*s,y+119*s,z],[x-33*s,y+77*s,z+9*s],8*s,M.teal,6);
 g.cylinder([x+24*s,y+118*s,z],[x+44*s,y+(92+reach)*s,z+12*s],8*s,M.teal,6);
 g.cylinder([x+44*s,y+(92+reach)*s,z+12*s],[x+71*s,y+(98+reach)*s,z+23*s],7*s,M.teal,6);
 g.sphere(x+73*s,y+(98+reach)*s,z+23*s,7*s,M.wall);
 g.cylinder([x,y+124*s,z],[x,y+141*s,z],7*s,M.wall,6);g.sphere(x,y+156*s,z,20*s,M.wall);
 g.box(x,y+166*s,z,48*s,6*s,39*s,M.ink);g.box(x,y+172*s,z-1*s,33*s,15*s,28*s,M.darkSteel);
 g.box(x+7*s,y+153*s,z+18*s,9*s,9*s,7*s,M.wall);g.box(x+13*s,y+158*s,z+18*s,3*s,3*s,2*s,M.ink);
}
export function postBuilding(g,x,y,z,w=80,h=130,d=58,roof=true){
 g.box(x,y,z,w,h,d,M.wall);g.box(x,y+h-7,z,w+6,7,d+6,M.stone);
 if(roof){const xl=x-w*.56,xr=x+w*.56,k=z-d*.6,f=z+d*.6;g.face([[xl,y+h,k],[xr,y+h,k],[x,y+h+38,k]],M.darkSteel,{normal:[0,0,-1]});g.face([[xl,y+h,f],[x,y+h+38,f],[xr,y+h,f]],M.darkSteel,{normal:[0,0,1]});g.face([[xl,y+h,f],[xl,y+h,k],[x,y+h+38,k],[x,y+h+38,f]],M.steel,{normal:unit([-1,.8,0])});g.face([[xr,y+h,k],[xr,y+h,f],[x,y+h+38,f],[x,y+h+38,k]],M.darkSteel,{normal:unit([1,.8,0])});}
 for(let row=0;row<2;row++)for(let c=0;c<3;c++){const xx=x-w*.34+c*w*.34,yy=y+h*.48+row*h*.29;g.box(xx,yy,z+d/2+1,w*.14,h*.15,2,M.darkSteel);g.box(xx-1,yy+2,z+d/2+2,w*.1,h*.1,1,M.glass);}
 g.box(x,y,z+d/2+2,w*.21,h*.32,3,M.wood);g.box(x,y+h*.35,z+d/2+3,w*.3,5,2,M.brass);
}
export function table(g,x,y,z,w=360,d=115){
 for(const dx of [-w*.43,w*.43])for(const dz of [-d*.36,d*.36])g.box(x+dx,0,z+dz,13,y,13,M.wood);
 g.box(x,y,z,w,14,d,M.woodTop);g.box(x,y+13,z,w,3,d,M.paper);g.box(x,y-17,z+d*.45,w,17,8,M.wood);
}
export function gauge(g,x,y,z,value=.6,r=29){
 g.cylinder([x,y,z-4],[x,y,z+5],r+4,M.brass,14);g.cylinder([x,y,z+5],[x,y,z+6],r,M.paper,14);
 for(let i=0;i<9;i++){const a=Math.PI*.78+i/8*Math.PI*1.45;g.line([x+Math.cos(a)*r*.76,y-Math.sin(a)*r*.76,z+8],[x+Math.cos(a)*r*.9,y-Math.sin(a)*r*.9,z+8],M.ink,1);}
 const a=Math.PI*.78+value*Math.PI*1.45;g.line([x,y,z+9],[x+Math.cos(a)*r*.69,y-Math.sin(a)*r*.69,z+9],M.rust,2);g.box(x-2,y-2,z+9,4,4,1,M.ink);
}
