/**
 * Reusable route, road and bridge primitives.
 * Points are [x,z] world coordinates; heightAt(x,z) supplies ground elevation.
 */
import * as THREE from '../../engine/vendor/three.module.js';

export function distanceToPolyline(x,z,points){
 let best=Infinity;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  best=Math.min(best,Math.hypot(x-(a[0]+dx*t),z-(a[1]+dz*t)));
 }
 return best;
}
function curveFrom(points){
 if(!Array.isArray(points)||points.length<2)throw new TypeError('Route needs at least two [x,z] points');
 return new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
}
export function createRibbon(parent,points,options={}){
 const {width=6,segments=160,heightAt=()=>0,lift=.05,material=null,color='#74766d',
  name='Route ribbon'}=options;
 if(!(width>0)||!Number.isInteger(segments)||segments<1)throw new RangeError('width and segments must be positive');
 const curve=curveFrom(points),positions=[],uvs=[],indices=[];
 for(let i=0;i<=segments;i++){
  const u=i/segments,p=curve.getPoint(u),t=curve.getTangent(u);
  const nx=-t.z,nz=t.x,len=Math.hypot(nx,nz)||1;
  for(const side of [-1,1]){
   const x=p.x+nx/len*width*.5*side,z=p.z+nz/len*width*.5*side;
   positions.push(x,heightAt(x,z)+lift,z);uvs.push(side*.5+.5,u*curve.getLength()/Math.max(1,width));
  }
  if(i<segments){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const mat=material||new THREE.MeshStandardMaterial({color,roughness:.92,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;parent.add(mesh);
 return {mesh,geometry,material:mat,curve,dispose(){parent.remove(mesh);geometry.dispose();if(!material)mat.dispose();}};
}
export function createRoad(parent,points,options={}){
 const {width=7,shoulderWidth=1.2,markings=false,heightAt=()=>0}=options;
 const shoulder=createRibbon(parent,points,{...options,width:width+shoulderWidth*2,
  color:options.shoulderColor||'#aaa58e',lift:options.shoulderLift??.02,name:'Road shoulder'});
 const surface=createRibbon(parent,points,{...options,width,color:options.roadColor||'#646d69',
  lift:options.roadLift??.06,name:'Road surface'});
 const marks=[];
 if(markings){
  const curve=surface.curve,count=Math.max(8,Math.floor(curve.getLength()/8));
  const material=new THREE.MeshBasicMaterial({color:options.markingColor||'#e6d7a6'});
  for(let i=2;i<count;i+=3){
   const p=curve.getPoint(i/count),t=curve.getTangent(i/count);
   const dash=new THREE.Mesh(new THREE.BoxGeometry(.14,.035,2.1),material);
   dash.position.set(p.x,heightAt(p.x,p.z)+.095,p.z);
   dash.rotation.y=Math.atan2(t.x,t.z);parent.add(dash);marks.push(dash);
  }
  return {shoulder,surface,markings:marks,dispose(){shoulder.dispose();surface.dispose();for(const m of marks){parent.remove(m);m.geometry.dispose();}material.dispose();}};
 }
 return {shoulder,surface,markings:marks,dispose(){shoulder.dispose();surface.dispose();}};
}
export function createBridge(parent,options={}){
 const {start=[0,0,0],end=[0,0,40],width=8,deckThickness=.65,railHeight=1.1,
  postSpacing=4,deckColor='#667a7b',railColor='#d9d2b9',supportCount=2}=options;
 const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),delta=b.clone().sub(a);
 const length=delta.length();if(!(length>0&&width>0))throw new RangeError('Bridge span and width must be positive');
 const group=new THREE.Group();group.name='Reusable simple bridge';
 const deck=new THREE.Mesh(new THREE.BoxGeometry(width,deckThickness,length),
  new THREE.MeshStandardMaterial({color:deckColor,roughness:.78}));
 deck.position.copy(a).add(b).multiplyScalar(.5);deck.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),delta.clone().normalize());
 group.add(deck);
 const railMat=new THREE.MeshStandardMaterial({color:railColor,roughness:.72});
 const railGeo=new THREE.BoxGeometry(.12,railHeight,length);
 const postGeo=new THREE.BoxGeometry(.12,railHeight,.12);
 for(const side of [-1,1]){
  const offset=new THREE.Vector3(1,0,0).applyQuaternion(deck.quaternion).multiplyScalar(width*.5);
  const rail=new THREE.Mesh(railGeo,railMat);rail.position.copy(deck.position).add(offset.clone().multiplyScalar(side));
  rail.position.y+=deckThickness*.5+railHeight*.5;rail.quaternion.copy(deck.quaternion);group.add(rail);
  const count=Math.max(1,Math.floor(length/postSpacing));
  for(let i=0;i<=count;i++){
   const t=i/count,p=a.clone().lerp(b,t).add(offset.clone().multiplyScalar(side));
   const post=new THREE.Mesh(postGeo,railMat);post.position.copy(p);post.position.y+=deckThickness*.5+railHeight*.5;
   post.quaternion.copy(deck.quaternion);group.add(post);
  }
 }
 if(supportCount>0){
  const supportMat=new THREE.MeshStandardMaterial({color:'#66777a',roughness:.85});
  for(let i=1;i<=supportCount;i++){
   const t=i/(supportCount+1),p=a.clone().lerp(b,t);
   const h=Math.max(.1,deck.position.y-deckThickness*.5);
   const support=new THREE.Mesh(new THREE.CylinderGeometry(.38,.52,h,8),supportMat);
   support.position.set(p.x,h*.5,p.z);group.add(support);
  }
 }
 parent.add(group);
 return {group,dispose(){parent.remove(group);group.traverse(o=>{if(o.geometry)o.geometry.dispose();});const mats=new Set();group.traverse(o=>{if(o.material)mats.add(o.material);});for(const m of mats)m.dispose();}};
}
export function createRouteFollower(object,points,options={}){
 const {speed=1,phase=0,heightAt=()=>0,heightOffset=0,reverse=false}=options;
 const curve=curveFrom(points),duration=Math.max(1,curve.getLength()/Math.max(.001,Math.abs(speed)));
 return {curve,duration,update(time){
  let u=((phase+(time/duration)*(reverse?-1:1))%1+1)%1;
  const p=curve.getPointAt(u),t=curve.getTangentAt(u);
  object.position.set(p.x,heightAt(p.x,p.z)+heightOffset,p.z);
  object.rotation.y=Math.atan2(-t.x,-t.z);
  return u;
 }};
}
