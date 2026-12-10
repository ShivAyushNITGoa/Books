import * as THREE from '../../engine/vendor/three.module.js';
/** Modular runway pavement, edge/centre markings and threshold lights. */
export function createRunway(parent,{length=900,width=42,thickness=.35,position=[0,0,0],heading=0,dashLength=24,dashGap=24,edgeWidth=.65,lightSpacing=18,asphaltColor=0x555b5d,markingColor=0xe5e2d4,lightColor=0xf1dfad}={}){
 if(!(length>80&&width>12&&thickness>0&&dashLength>0&&dashGap>=0&&lightSpacing>0))throw new Error('Invalid runway dimensions');
 const root=new THREE.Group();root.position.fromArray(position);root.rotation.y=heading;parent.add(root);
 const asphalt=new THREE.MeshStandardMaterial({color:asphaltColor,roughness:.95}),marking=new THREE.MeshStandardMaterial({color:markingColor,roughness:.8}),lamp=new THREE.MeshBasicMaterial({color:lightColor});
 const box=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);root.add(o);return o;};
 box(asphalt,0,0,0,width,thickness,length);
 for(const side of[-1,1])box(marking,side*(width/2-edgeWidth/2),thickness/2+.012,0,edgeWidth,.025,length);
 for(let z=-length/2+dashLength/2;z<length/2-dashLength/2;z+=dashLength+dashGap)box(marking,0,thickness/2+.014,z,.65,.028,dashLength);
 for(const end of[-1,1]){const z=end*(length/2-8);for(let i=0;i<10;i++){const x=(i-4.5)*(width*.065);box(marking,x,thickness/2+.016,z,width*.045,.03,5.5);}for(const side of[-1,1])for(let x=width/2+2;x<width/2+15;x+=lightSpacing)box(lamp,side*x,thickness/2+.08,end*(length/2+5),.18,.12,.18);}
 return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[asphalt,marking,lamp])m.dispose();}};
}
