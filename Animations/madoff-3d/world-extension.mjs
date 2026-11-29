// Additional connected, procedural architecture. All pieces are geometry in
// the same world as the office; no image planes, external models or textures.
export function expandWorld(THREE,scene){
 const boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(1,1,1,10);
 const material=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.72,...extra});
 const stone=material(0x2b3c42),dark=material(0x182b34),steel=material(0x566460,{metalness:.45}),brass=material(0x96783e,{metalness:.55});
 const warm=new THREE.MeshBasicMaterial({color:0xc6a276}),asphalt=material(0x242b2f);
 const put=(g,m,x,y,z,sx,sy,sz,parent=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;};
 const box=(m,x,y,z,sx,sy,sz,parent)=>put(boxG,m,x,y,z,sx,sy,sz,parent);
 // Office door leads into a properly walled and lit hallway, rather than an
 // isolated doorway over an empty floor. The established camera path remains clear.
 const hall=new THREE.Group();scene.add(hall);
 box(dark,-6.83,3,-11.1,.17,6,8.1,hall);box(dark,-4.47,3,-11.1,.17,6,8.1,hall);
 box(stone,-5.65,6.02,-11.1,2.5,.18,8.1,hall);box(stone,-5.65,-.14,-13.3,2.5,.28,8.5,hall);
 for(const z of [-8.7,-10.4,-12.1,-13.8,-15.5]){
  box(brass,-5.65,5.84,z,2.2,.06,.07,hall);
  for(const x of [-6.70,-4.60]){box(brass,x,2.7,z,.04,5.4,.06,hall);box(warm,x,3.7,z,.06,.25,.12,hall);}
 }
 box(dark,-5.65,2.8,-17.2,2.5,5.6,.15,hall);
 box(stone,-5.65,2.1,-17.09,1.4,4.2,.08,hall);box(brass,-5.65,4.23,-17.01,1.5,.08,.04,hall);
 // Layered rooftops and architectural silhouettes across the distant skyline.
 const district=new THREE.Group();scene.add(district);
 const buildings=[[-32,-38,8,24],[-23,-43,9,30],[-14,-52,7,20],[-5,-57,8,33],[5,-61,8,27],[14,-54,9,35],[24,-44,8,24],[33,-39,8,31]];
 const lit=[];
 for(let i=0;i<buildings.length;i++){
  const [x,z,w,h]=buildings[i];box(i%2?stone:dark,x,h/2,z,w,h,6,district);
  box(steel,x,h+.15,z,w+.4,.3,6.4,district);box(stone,x,h+1,z,w*.5,1.7,3,district);
  for(let y=3;y<h-2;y+=3)for(let dx=-w*.35;dx<=w*.36;dx+=w*.23)if((Math.round(y+dx+i*5)%3)!==0)lit.push([x+dx,y,z+3.02]);
 }
 const windows=new THREE.InstancedMesh(boxG,warm,lit.length),dummy=new THREE.Object3D();
 lit.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.scale.set(.25,.7,.025);dummy.updateMatrix();windows.setMatrixAt(i,dummy.matrix);});district.add(windows);
 // A real boulevard, lane markings and street lamps give the city a ground
 // plane and spatial depth when viewed through the office window.
 box(asphalt,0,-.09,-17.8,64,.1,4.4,district);
 for(let x=-30;x<=30;x+=4)box(brass,x,-.029,-17.8,1.6,.015,.08,district);
 for(let x=-28;x<=28;x+=8)for(const z of [-15.1,-20.5]){
  put(cylG,steel,x,1.65,z,.045,3.3,.045,district);box(steel,x,3.3,z,.7,.06,.06,district);box(warm,x+.27,3.25,z,.22,.07,.14,district);
 }
 // Bridge spans the far block: fine horizontal structure for parallax.
 box(steel,0,5.8,-32,44,.35,.8,district);
 for(const x of [-17,-9,9,17]){box(steel,x,3,-32,.22,6,.4,district);box(brass,x,6.3,-32,.1,1,.1,district);}
 // Quiet traffic is modeled and moves on the world clock, not as a texture.
 const cars=[];
 for(let i=0;i<4;i++){
  const car=new THREE.Group();district.add(car);const paint=material([0x45575a,0x725747,0x4a4844,0x5b6b6b][i]);
  box(paint,0,.38,0,1.6,.45,.72,car);box(dark,0,.72,0,.82,.32,.6,car);
  for(const x of [-.5,.5])for(const z of [-.38,.38])put(cylG,dark,x,.19,z,.18,.09,.18,car).rotation.x=Math.PI/2;
  box(warm,.81,.42,0,.03,.12,.55,car);cars.push(car);
 }
 return time=>{cars.forEach((car,i)=>{car.position.set(((time*(i%2?-.65:.8)+i*16+96)%72+72)%72-36,0,i%2?-18.6:-16.9);car.rotation.y=i%2?Math.PI:0;});};
}
