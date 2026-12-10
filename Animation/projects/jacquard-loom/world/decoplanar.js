// R03 anti z-fight pass. Two different-looking surfaces that lie in the same
// plane and overlap flicker (z-fight) whenever the camera moves; under the
// logarithmic depth buffer polygonOffset is ignored (depth is written per
// fragment), so the only real fix is geometry. This pass finds every such pair
// (world-space triangles bucketed by facing and plane offset, 1.5 mm tolerance,
// exact 2-D overlap by convex clipping) and nudges one mesh 2 mm along the
// shared face normal so the order is fixed. It moves the non-batched / smaller
// surface (the decal, the plate, the trim), repeats until nothing is left,
// and is deterministic (meshes are visited in scene order).
// tests/coplanar.mjs reports whatever is left.
import * as T from '../../../engine/vendor/three.module.js';
const Q=.0015,NUDGE=.002,MAXTRI=60000;
const lookOf=o=>{const M=Array.isArray(o.material)?o.material[0]:o.material;return(M.color?M.color.getHexString():'')+'|'+(M.map?M.map.uuid:'')+'|'+(!!M.transparent)+'|'+(M.blending===2);};
export function findPairs(meshes){
 const tris=[],B=new Map();
 meshes.forEach((o,id)=>{const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count;if(n>MAXTRI)return;const e=o.matrixWorld.elements;
  const X=k=>{const x=P.getX(k),y=P.getY(k),z=P.getZ(k);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];};
  for(let k=0;k+2<n;k+=3){const a=X(I?I.getX(k):k),b=X(I?I.getX(k+1):k+1),c=X(I?I.getX(k+2):k+2);
   const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(nn[0],nn[1],nn[2]);if(l<1e-7)continue;
   const N=[nn[0]/l,nn[1]/l,nn[2]/l];if(N[1]<-.9&&Math.max(a[1],b[1],c[1])<.02)continue; // undersides resting on the ground are never seen
   const i=tris.length;tris.push({id,a,b,c,n:N,area:l/2});
   const key=N.map(x=>Math.round(x*40)).join(',')+'|'+Math.round((N[0]*a[0]+N[1]*a[1]+N[2]*a[2])/Q);if(!B.has(key))B.set(key,[]);B.get(key).push(i);}});
 const looks=meshes.map(lookOf),pairs=new Map();
 const clip=(s,c)=>{let o=s;for(let i=0;i<c.length&&o.length;i++){const A=c[i],C=c[(i+1)%c.length],inp=o;o=[];const side=p=>(C[0]-A[0])*(p[1]-A[1])-(C[1]-A[1])*(p[0]-A[0]);
   for(let j=0;j<inp.length;j++){const P=inp[j],R=inp[(j+1)%inp.length],sp=side(P),sr=side(R);if(sp>=0)o.push(P);if((sp>=0)!==(sr>=0)){const k=sp/(sp-sr);o.push([P[0]+(R[0]-P[0])*k,P[1]+(R[1]-P[1])*k]);}}}
  let A=0;for(let i=0;i<o.length;i++){const p=o[i],q=o[(i+1)%o.length];A+=p[0]*q[1]-q[0]*p[1];}return Math.abs(A)/2;};
 const ccw=P=>((P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[1][1]-P[0][1])*(P[2][0]-P[0][0]))<0?[P[0],P[2],P[1]]:P;
 for(const[k,list]of B){const[qn,dq]=k.split('|'),nb=B.get(qn+'|'+(+dq+1))||[],cand=list.concat(nb);if(cand.length<2)continue;
  {const ids=new Set();for(const c of cand){ids.add(tris[c].id);if(ids.size>1)break;}if(ids.size<2)continue;} // a single mesh (subdivided ground)

  // per mesh: its triangles in this bucket and their world AABB; only different-looking
  // mesh pairs whose boxes touch are compared triangle by triangle
  const grp=(L,G=new Map())=>{for(const i of L){const t=tris[i];let g=G.get(t.id);if(!g)G.set(t.id,g={t:[],mn:[1e9,1e9,1e9],mx:[-1e9,-1e9,-1e9]});g.t.push(t);for(const p of[t.a,t.b,t.c])for(let q=0;q<3;q++){g.mn[q]=Math.min(g.mn[q],p[q]);g.mx[q]=Math.max(g.mx[q],p[q]);}}return G;};
  const GL=grp(list),GN=grp(nb),touch=(g,h)=>[0,1,2].every(q=>g.mn[q]<=h.mx[q]+.002&&h.mn[q]<=g.mx[q]+.002),work=[];
  const ids=[...GL.keys()];ids.forEach((ia,x)=>{const g=GL.get(ia);for(let y=x+1;y<ids.length;y++){const h=GL.get(ids[y]);if(looks[ia]!==looks[ids[y]]&&touch(g,h))work.push([g,h]);}
   for(const[ib,h]of GN)if(ib!==ia&&looks[ia]!==looks[ib]&&touch(g,h))work.push([g,h]);});
  for(const[g,h]of work)for(const ti of g.t)for(const tj of h.t){if(Math.abs(ti.n[0]*(tj.a[0]-ti.a[0])+ti.n[1]*(tj.a[1]-ti.a[1])+ti.n[2]*(tj.a[2]-ti.a[2]))>.001)continue; // >1 mm apart: the depth buffer separates them
   const n=ti.n,U0=Math.abs(n[1])<.9?[n[2],0,-n[0]]:[1,0,0],ul=Math.hypot(...U0),U=U0.map(v=>v/ul),V=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]];
   const pr=t=>ccw([t.a,t.b,t.c].map(p=>[p[0]*U[0]+p[1]*U[1]+p[2]*U[2],p[0]*V[0]+p[1]*V[1]+p[2]*V[2]]));const pi=pr(ti),pj=pr(tj);
   const bx=P=>[Math.min(P[0][0],P[1][0],P[2][0]),Math.max(P[0][0],P[1][0],P[2][0]),Math.min(P[0][1],P[1][1],P[2][1]),Math.max(P[0][1],P[1][1],P[2][1])],A1=bx(pi),A2=bx(pj);
   if(A1[1]<=A2[0]||A2[1]<=A1[0]||A1[3]<=A2[2]||A2[3]<=A1[2])continue;const ar=clip(pi,pj);if(ar<1e-6)continue;
   const a=Math.min(ti.id,tj.id),b=Math.max(ti.id,tj.id),pk=a+'~'+b+'~'+n.map(v=>Math.round(v*20)).join(',');const r=pairs.get(pk)||{a,b,n,area:0};r.area+=ar;pairs.set(pk,r);}}
 const area=new Map();for(const t of tris)area.set(t.id,(area.get(t.id)||0)+t.area);
 return{pairs:[...pairs.values()],area};}
// meshes: candidates; movable(o) says whether o may be nudged (batches are not)
export function decoplanar(root,{movable=o=>!o.userData.batched,log=null}={}){
 const left=[];
 for(let pass=0;pass<8;pass++){root.updateMatrixWorld(true);const meshes=[];root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.attributes?.position)meshes.push(o);});
  const{pairs,area}=findPairs(meshes);if(!pairs.length)break;const moved=new Map();left.length=0;
  for(const p of pairs){const A=meshes[p.a],B=meshes[p.b],ma=movable(A),mb=movable(B);
   let m=null;if(ma&&mb)m=(area.get(p.a)||0)<=(area.get(p.b)||0)?A:B;else if(ma)m=A;else if(mb)m=B;
   if(!m){left.push(p);continue;}
   const k=m.uuid,acc=moved.get(k)||{o:m,dirs:[]};if(!acc.dirs.some(d=>d[0]*p.n[0]+d[1]*p.n[1]+d[2]*p.n[2]>.95))acc.dirs.push(p.n);moved.set(k,acc);}
  for(const{o,dirs}of moved.values()){const w=new T.Vector3();
   // faces on BOTH ends of one axis (e.g. a cornice exactly as long as the wall): a
   // translation cancels out, so the mesh is shrunk by 2 mm at each end instead
   const opp=dirs.filter(d=>dirs.some(e=>d[0]*e[0]+d[1]*e[1]+d[2]*e[2]<-.95)),one=dirs.filter(d=>!opp.includes(d));
   if(opp.length){o.geometry.boundingBox||o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox,sz=new T.Vector3().subVectors(bb.max,bb.min),q=new T.Quaternion();o.matrixWorld.decompose(new T.Vector3(),q,new T.Vector3());const qi=q.clone().invert(),done=new Set();
    for(const d of opp){const l=new T.Vector3(...d).applyQuaternion(qi),ax=['x','y','z'],k=[Math.abs(l.x),Math.abs(l.y),Math.abs(l.z)],i=k.indexOf(Math.max(...k));if(k[i]<.9||done.has(i))continue;done.add(i);
     const ws=new T.Vector3();o.matrixWorld.decompose(new T.Vector3(),new T.Quaternion(),ws);const ext=sz[ax[i]]*Math.abs(ws[ax[i]]);if(ext>8*NUDGE)o.scale[ax[i]]*=1-2*NUDGE/ext;}}
   for(const d of one)w.add(new T.Vector3(...d).multiplyScalar(NUDGE));
   // world offset -> parent space
   if(o.parent){const inv=new T.Matrix4().copy(o.parent.matrixWorld).invert();const p0=new T.Vector3().setFromMatrixPosition(o.matrixWorld);const p1=p0.clone().add(w);p0.applyMatrix4(inv);p1.applyMatrix4(inv);o.position.add(p1.sub(p0));}
   else o.position.add(w);}
  if(!moved.size)break;}
 if(log&&left.length)log(left.map(p=>({n:p.n,cm2:+(p.area*1e4).toFixed(1)})));
 return left;}
