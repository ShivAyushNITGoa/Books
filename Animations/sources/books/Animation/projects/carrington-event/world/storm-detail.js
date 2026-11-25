import {T,group,ball,glow,C} from './common.js';
import {GEOGRAPHIC_AXIS} from './spatial.js';
/** Schematic bow shock, diverted solar wind and polar precipitation. Plasma
 * paths remain outside the solid Earth; no fireball passes through it. */
export function stormInteraction(parent,radius=24){
 const root=group(parent);root.name='dayside-shock-and-polar-coupling';
 const vertices=[],indices=[],rings=24,sectors=96;
 for(let j=0;j<=rings;j++)for(let k=0;k<=sectors;k++){
  const rho=j/rings*radius*2.8,phi=k/sectors*Math.PI*2;
  vertices.push(-radius*2.0+rho*rho/(radius*5.2),Math.cos(phi)*rho,Math.sin(phi)*rho);
  if(j<rings&&k<sectors){const q=j*(sectors+1)+k;indices.push(q,q+1,q+sectors+1,q+1,q+sectors+2,q+sectors+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const shock=new T.Mesh(g,new T.MeshBasicMaterial({color:0x80cbd5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));root.add(shock);
 const traces=[];
 for(let i=0;i<72;i++){
  const phi=i/72*Math.PI*2,rho=radius*(1.43+(i%5)*.23),yy=Math.cos(phi)*rho,zz=Math.sin(phi)*rho;
  const path=new T.CatmullRomCurve3([new T.Vector3(-130,yy*.76,zz*.76),new T.Vector3(-65,yy*.82,zz*.82),new T.Vector3(-32,yy,zz),new T.Vector3(18,yy*1.15,zz*1.15),new T.Vector3(100,yy*.9,zz*.9)]);
  const marker=ball(root,glow(0xe4b884,.65),[0,0,0],.13+(i%3)*.045);traces.push({path,marker});
 }
 const poles=group(root);poles.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...GEOGRAPHIC_AXIS));
 const ovals=[];
 for(const sign of [-1,1]){
  const points=[];
  for(let i=0;i<=128;i++){const phi=i/128*Math.PI*2,theta=.27+.025*Math.sin(phi*4),rr=radius*1.014;points.push(new T.Vector3(rr*Math.sin(theta)*Math.cos(phi),sign*rr*Math.cos(theta),rr*Math.sin(theta)*Math.sin(phi)));}
  const geo=new T.BufferGeometry().setFromPoints(points),mat=new T.LineBasicMaterial({color:0x89f4ba,transparent:true,opacity:0,blending:T.AdditiveBlending});poles.add(new T.Line(geo,mat));ovals.push(mat);
 }
 return {root,traces,update(t,strength){
  root.visible=strength>.005;shock.material.opacity=strength*(.035+.012*Math.sin(t*1.4));
  traces.forEach(({path,marker},i)=>{marker.position.copy(path.getPoint(((t*.19+i/72)%1+1)%1));marker.visible=strength>.02;});
  ovals.forEach(m=>m.opacity=strength*.8);
  return {bowShock:true,windDivertedAroundEarth:true,polarOval:true,schematicNotMHD:true};
 }};
}
