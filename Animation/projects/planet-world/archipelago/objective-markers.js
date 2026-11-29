import * as T from '../assets/vendor/three.module.js';
import {walkingHeight} from './terrain.js';
// Floating, non-solid guidance beacons. These are visual pointers, not props.
export function createObjectiveMarkers(scene){
 function marker(color,height){const group=new T.Group(),material=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.8,transparent:true,opacity:.8,depthWrite:false}),ring=new T.Mesh(new T.TorusGeometry(2.1,.12,8,32),material),beam=new T.Mesh(new T.CylinderGeometry(.12,.12,13,8),material),diamond=new T.Mesh(new T.OctahedronGeometry(.9),material);ring.rotation.x=Math.PI/2;ring.position.y=height;beam.position.y=height+7;diamond.position.y=height+1.8;group.add(ring,beam,diamond);group.visible=false;scene.add(group);return group;}
 const level=marker('#f5b846',4),mission=marker('#4edcc4',7);
 function place(group,guide){group.visible=!!guide;if(guide){const p=guide.point;group.position.set(p.x,walkingHeight(p.x,p.z),p.z);}}
 return {level,mission,update(levelGuide,missionGuide){place(level,levelGuide);place(mission,missionGuide);}};
}
