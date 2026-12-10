import * as THREE from '../../engine/vendor/three.module.js';
/** Schematic bow shock, diverted solar-wind traces and polar ovals (not MHD). */
export function createStormInteraction(parent,{radius=24,axis=[0,1,0],flowCount=48,color=0x80cbd5,traceColor=0xe4b884,ovalColor=0x89f4ba}={}){
 if(!(radius>0&&Number.isInteger(flowCount)&&flowCount>=4&&Array.isArray(axis)&&axis.length===3&&axis.every(Number.isFinite)))throw new Error('Invalid storm interaction parameters');
 const root=new THREE.Group();root.name='Schematic magnetospheric storm interaction';parent.add(root);
 const vertices=[],indices=[],rings=20,sectors=72;
 for(let j=0;j<=rings;j++)for(let k=0;k<=sectors;k++){const rho=j/rings*radius*2.8,phi=k/sectors*Math.PI*2;vertices.push(-radius*2+rho*rho/(radius*5.2),Math.cos(phi)*rho,Math.sin(phi)*rho);if(j<rings&&k<sectors){const q=j*(sectors+1)+k;indices.push(q,q+1,q+sectors+1,q+1,q+sectors+2,q+sectors+1);}}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const shockMat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),shock=new THREE.Mesh(geometry,shockMat);root.add(shock);
 const markerGeo=new THREE.SphereGeometry(.14,8,6),markerMat=new THREE.MeshBasicMaterial({color:traceColor}),markers=[],paths=[];
 for(let i=0;i<flowCount;i++){const phi=i/flowCount*Math.PI*2,rho=radius*(1.35+(i%5)*.17),y=Math.cos(phi)*rho,z=Math.sin(phi)*rho;const points=[[-radius*5,y*.75,z*.75],[-radius*2.7,y*.82,z*.82],[-radius*1.3,y,z],[radius*.75,y*1.15,z*1.15],[radius*4,y*.9,z*.9]].map(p=>new THREE.Vector3(...p));const curve=new THREE.CatmullRomCurve3(points),marker=new THREE.Mesh(markerGeo,markerMat);root.add(marker);paths.push(curve);markers.push(marker);}
 const poles=new THREE.Group();poles.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...axis).normalize());root.add(poles);const ovalMats=[];
 for(const sign of[-1,1]){const pts=[];for(let i=0;i<=96;i++){const phi=i/96*Math.PI*2,theta=.27+.025*Math.sin(phi*4),rr=radius*1.014;pts.push(new THREE.Vector3(rr*Math.sin(theta)*Math.cos(phi),sign*rr*Math.cos(theta),rr*Math.sin(theta)*Math.sin(phi)));}const g=new THREE.BufferGeometry().setFromPoints(pts),m=new THREE.LineBasicMaterial({color:ovalColor,transparent:true,opacity:.8,blending:THREE.AdditiveBlending});poles.add(new THREE.Line(g,m));ovalMats.push(m);}
 function update(time,strength=1){if(!Number.isFinite(time)||!Number.isFinite(strength))throw new Error('Time and strength must be finite');const s=Math.max(0,Math.min(1,strength));root.visible=s>.005;shockMat.opacity=s*(.035+.012*Math.sin(time*1.4));markers.forEach((marker,i)=>{marker.position.copy(paths[i].getPoint(((time*.19+i/flowCount)%1+1)%1));marker.visible=s>.02;});ovalMats.forEach(m=>m.opacity=s*.8);return {bowShock:true,windDivertedAroundEarth:true,polarOval:true,schematicNotMHD:true};}
 update(0,0);
 return {root,shock,markers,update,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());shockMat.dispose();markerMat.dispose();ovalMats.forEach(m=>m.dispose());}};
}
