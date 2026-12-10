// Coverage-preserving threads (R02 anti-shimmer). GL lines are always one
// pixel wide and alias: hundreds of warp threads, harness cords and lingo
// wires crawl and twinkle as the camera drifts. Here every thread is a thin
// camera-facing ribbon. Its true diameter is used while it covers more than
// a pixel; once it is thinner than MINPX it is widened to MINPX and made
// proportionally transparent, so the thread's screen coverage stays the same
// (no sub-pixel popping) and the MSAA resolve stays stable frame to frame.
// set(k, a, b, colA, colB, dia) stores segment k; view(camera, heightPx) builds
// the ribbon quads for the current camera (called once per rendered sample).
import{T}from'./geometry.js';
const MINPX=1.15;
export function ribbons(parent,max,{opacity=1,name='threads'}={}){
 const A=new Float32Array(max*3),B=new Float32Array(max*3),CA=new Float32Array(max*3),CB=new Float32Array(max*3),D=new Float32Array(max);
 const pos=new Float32Array(max*12),col=new Float32Array(max*16),idx=new Uint32Array(max*6);
 for(let k=0;k<max;k++){const v=k*4;idx.set([v,v+1,v+2,v+2,v+1,v+3],k*6);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage));g.setIndex(new T.BufferAttribute(idx,1));
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,opacity});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.name=name;o.renderOrder=2;parent.add(o);
 let count=0;
 function set(k,a,b,ca,cb,dia){A[k*3]=a[0];A[k*3+1]=a[1];A[k*3+2]=a[2];B[k*3]=b[0];B[k*3+1]=b[1];B[k*3+2]=b[2];
  CA.set(ca,k*3);CB.set(cb||ca,k*3);D[k]=dia;if(k+1>count)count=k+1;}
 const inv=new T.Matrix4(),eye=new T.Vector3();
 function view(camera,H){
  o.updateWorldMatrix(true,false);inv.copy(o.matrixWorld).invert();eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);
  const s=o.matrixWorld.getMaxScaleOnAxis()||1,pxk=2*Math.tan(camera.fov*Math.PI/360)/H/s;
  const ex=eye.x,ey=eye.y,ez=eye.z;
  for(let k=0;k<count;k++){const i=k*3,ax=A[i],ay=A[i+1],az=A[i+2],bx=B[i],by=B[i+1],bz=B[i+2];
   const dx=bx-ax,dy=by-ay,dz=bz-az;
   for(let e=0;e<2;e++){const px=e?bx:ax,py=e?by:ay,pz=e?bz:az,vx=px-ex,vy=py-ey,vz=pz-ez,dist=Math.hypot(vx,vy,vz);
    // side = normalize(dir x view)
    let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx;const sl=Math.hypot(sx,sy,sz)||1;sx/=sl;sy/=sl;sz/=sl;
    const minW=MINPX*pxk*dist,w=Math.max(D[k],minW),al=D[k]/w,h=w/2,v=(k*4+e*2)*3;
    pos[v]=px-sx*h;pos[v+1]=py-sy*h;pos[v+2]=pz-sz*h;pos[v+3]=px+sx*h;pos[v+4]=py+sy*h;pos[v+5]=pz+sz*h;
    const c=e?CB:CA,ci=(k*4+e*2)*4;col[ci]=col[ci+4]=c[i];col[ci+1]=col[ci+5]=c[i+1];col[ci+2]=col[ci+6]=c[i+2];col[ci+3]=col[ci+7]=al;}}
  g.setDrawRange(0,count*6);g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;}
 return{mesh:o,set,view,get count(){return count;},set count(v){count=v;}};}
