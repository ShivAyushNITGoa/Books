// Coplanar-overlap (z-fight) detector (R03). Walks every visible mesh in the
// world, buckets its world-space triangles by plane (facing + offset, 1.5 mm
// tolerance), and reports pairs of DIFFERENT-looking surfaces that overlap
// inside the same plane: those flicker (z-fight) as soon as the camera moves.
// Run: PREVIEW_URL=http://127.0.0.1:5023 node tests/coplanar.mjs  [MIN=cm2]
import{chromium}from'playwright';
import{writeFile,mkdir}from'node:fs/promises';
const out=new URL('../../../output/jacquard-loom/review03/',import.meta.url);await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5023')+'/projects/jacquard-loom/index.html?width=360');
 await p.waitForFunction(()=>window.jacquardLoom&&!document.querySelector('#play').disabled,null,{timeout:150000});
 const res=await p.evaluate(({MIN,TS})=>{const f=jacquardLoom,S=f.world.scene,out=new Map();
  for(const t of TS){f.render(t,{draw:false});S.updateMatrixWorld(true);
   const tris=[],metas=[];
   const look=m=>{const M=Array.isArray(m.material)?m.material[0]:m.material;return{col:M.color?M.color.getHexString():'',map:M.map?M.map.uuid:'',tr:!!M.transparent,po:!!M.polygonOffset,dw:M.depthWrite!==false,ds:M.side===2,blend:M.blending};};
   const vis=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;};
   S.traverse(o=>{if(!o.isMesh||!vis(o)||!o.geometry?.attributes?.position)return;const L=look(o);if(L.blend===2)return; // additive glows never z-fight visibly
    const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count;if(n>60000)return;
    const mats=o.isInstancedMesh?Array.from({length:o.count},(_,i)=>{const M=new o.matrixWorld.constructor();o.getMatrixAt(i,M);return M.premultiply(o.matrixWorld);}):[o.matrixWorld];
    mats.forEach((MW,ii)=>{const id=metas.length;const bp=new o.position.constructor();bp.setFromMatrixPosition(MW);metas.push({name:o.name||o.parent?.name||'',type:o.geometry.type,pos:[+bp.x.toFixed(2),+bp.y.toFixed(2),+bp.z.toFixed(2)],uuid:o.uuid+(o.isInstancedMesh?':'+ii:''),...L});
     const e=MW.elements,X=(k)=>{const x=P.getX(k),y=P.getY(k),z=P.getZ(k);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]];};
     for(let k=0;k+2<n;k+=3){const a=X(I?I.getX(k):k),bb=X(I?I.getX(k+1):k+1),c=X(I?I.getX(k+2):k+2);
      const u=[bb[0]-a[0],bb[1]-a[1],bb[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...nn);if(l<1e-7)continue;if(nn[1]/l<-.9&&Math.max(a[1],bb[1],c[1])<.02)continue; // buried downward faces (hill bases) are never seen
      tris.push({id,a,b:bb,c,n:[nn[0]/l,nn[1]/l,nn[2]/l],area:l/2});}});});
   // bucket by plane: quantised normal + offset (1.5 mm)
   const B=new Map(),Q=.0015,key=(t,dq)=>{const n=t.n,qn=n.map(x=>Math.round(x*40)),d=n[0]*t.a[0]+n[1]*t.a[1]+n[2]*t.a[2];return qn.join(',')+'|'+(Math.round(d/Q)+dq);};
   tris.forEach((t,i)=>{const k=key(t,0);if(!B.has(k))B.set(k,[]);B.get(k).push(i);});
   const proj=(t,U,V)=>[t.a,t.b,t.c].map(p=>[p[0]*U[0]+p[1]*U[1]+p[2]*U[2],p[0]*V[0]+p[1]*V[1]+p[2]*V[2]]);
   const clip=(sub,clp)=>{let o=sub;for(let i=0;i<clp.length&&o.length;i++){const A=clp[i],C=clp[(i+1)%clp.length],inp=o;o=[];const side=p=>(C[0]-A[0])*(p[1]-A[1])-(C[1]-A[1])*(p[0]-A[0]);
     for(let j=0;j<inp.length;j++){const P=inp[j],R=inp[(j+1)%inp.length],sp=side(P),sr=side(R);if(sp>=0)o.push(P);if((sp>=0)!==(sr>=0)){const k=sp/(sp-sr);o.push([P[0]+(R[0]-P[0])*k,P[1]+(R[1]-P[1])*k]);}}}
    let A=0;for(let i=0;i<o.length;i++){const p=o[i],q=o[(i+1)%o.length];A+=p[0]*q[1]-q[0]*p[1];}return Math.abs(A)/2;};
   const ccw=P=>{const s=(P[1][0]-P[0][0])*(P[2][1]-P[0][1])-(P[1][1]-P[0][1])*(P[2][0]-P[0][0]);return s<0?[P[0],P[2],P[1]]:P;};
   for(const[k,list]of B){const [qn,dq]=k.split('|');const cand=[...list];for(const dd of[1]){const k2=qn+'|'+(+dq+dd);if(B.has(k2))cand.push(...B.get(k2).map(i=>-1-i));}
    if(cand.length<2)continue;
    {const ids=new Set();for(const c of cand){ids.add(tris[c<0?-1-c:c].id);if(ids.size>1)break;}if(ids.size<2)continue;} // one mesh only (e.g. a subdivided ground plane)
    for(let x=0;x<list.length;x++)for(let y=x+1;y<cand.length;y++){const i=list[x],j=cand[y]<0?-1-cand[y]:cand[y];if(i===j)continue;const ti=tris[i],tj=tris[j];if(ti.id===tj.id)continue;if(Math.abs(ti.n[0]*(tj.a[0]-ti.a[0])+ti.n[1]*(tj.a[1]-ti.a[1])+ti.n[2]*(tj.a[2]-ti.a[2]))>.001)continue;
     const mi=metas[ti.id],mj=metas[tj.id];if(mi.col===mj.col&&mi.map===mj.map&&mi.tr===mj.tr)continue; // identical look: invisible
     if(mi.po!==mj.po)continue; // a polygon-offset decal resolves it
     const n=ti.n,U=Math.abs(n[1])<.9?[n[2],0,-n[0]]:[1,0,0],ul=Math.hypot(...U),U2=U.map(v=>v/ul),V=[n[1]*U2[2]-n[2]*U2[1],n[2]*U2[0]-n[0]*U2[2],n[0]*U2[1]-n[1]*U2[0]];
     const pi=ccw(proj(ti,U2,V)),pj=ccw(proj(tj,U2,V));
     const bx=P=>[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))],A1=bx(pi),A2=bx(pj);
     if(A1[1]<=A2[0]||A2[1]<=A1[0]||A1[3]<=A2[2]||A2[3]<=A1[2])continue;
     const ar=clip(pi,pj);if(ar<1e-6)continue;
     const pk=[mi.uuid,mj.uuid].sort().join('~');const r=out.get(pk)||{a:mi,b:mj,area:0,at:ti.a.map(v=>+v.toFixed(2)),n:ti.n.map(v=>Math.round(v*100)/100),t};r.area+=ar;out.set(pk,r);}}}
  return[...out.values()].filter(r=>r.area*1e4>=MIN).sort((a,b)=>b.area-a.area).map(r=>({cm2:+(r.area*1e4).toFixed(1),at:r.at,n:r.n,t:r.t,a:{name:r.a.name,type:r.a.type,pos:r.a.pos,col:r.a.col,tex:!!r.a.map,tr:r.a.tr},b:{name:r.b.name,type:r.b.type,pos:r.b.pos,col:r.b.col,tex:!!r.b.map,tr:r.b.tr}}));},{MIN:Number(process.env.MIN||1),TS:(process.env.TS||'7,30,43,56,67,85,106').split(',').map(Number)});
 await writeFile(new URL('coplanar.json',out),JSON.stringify({pairs:res,errors},null,1));
 for(const r of res.slice(0,Number(process.env.TOP||60)))console.log(r.cm2+'cm2 @'+r.at.join(',')+' n'+r.n.join(',')+' t'+r.t,'|',r.a.type,r.a.col,r.a.tex?'tex':'',r.a.pos.join(','),'<>',r.b.type,r.b.col,r.b.tex?'tex':'',r.b.pos.join(','));
 console.log('PAIRS',res.length,'ERRORS',errors.length,'BUILD',JSON.stringify(await p.evaluate(()=>window.__decoplanar)));
}finally{await b.close();}
