import * as T from '../../../engine/vendor/three.module.js';
import {heightAt, SETS} from './geography.js';
import {hash} from '../direction/math.js';
import {canvasTexture, batchStatic} from '../assets/drawing.js';

/** Close-range scale cues: instanced meadow edges, worn ground and workshop
 * fittings. The runway, cages and hero bird's seed patch deliberately stay clear. */
export function buildLandscapeDetail(scene, k) {
  const group = new T.Group(); group.name = 'fine landscape and workshop detail'; scene.add(group);
  const blade = new T.BufferGeometry();
  blade.setAttribute('position', new T.Float32BufferAttribute([
    -.12,0,0, .12,0,0, .08,.85,.12,
    0,0,-.12, 0,0,.12, -.12,.7,.07,
  ],3)); blade.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({color:'#84945a',side:T.DoubleSide});
  const patches = [[-150,-355,75,48],[150,-80,78,65],[80,420,68,60],[515,515,90,72],[-360,240,300,150]];
  const dummy = new T.Object3D(); let grassCount=0;
  for(const [cx,cz,w,d] of patches) {
    const placements=[];
    for(let i=0;i<1800;i++) {
      const x=cx+(hash(i,Math.round(cx))- .5)*w,z=cz+(hash(i,Math.round(cz))-.5)*d;
      if (x>-181&&x<-119&&z>-371&&z<-328 || x>112&&x<190&&z>-115&&z<-43 ||
          x>469&&x<562&&z>477&&z<552 || x>-520&&x<70&&z>236&&z<285 ||
          x>65&&x<98&&z>400&&z<443) continue;
      placements.push([x,z]);
    }
    const grass=new T.InstancedMesh(blade,mat,placements.length);grass.name='meadow-edge grass';
    placements.forEach(([x,z],i)=>{
      dummy.position.set(x,heightAt(x,z)+.04,z);dummy.rotation.set(0,hash(i,105)*Math.PI,0);
      dummy.scale.setScalar(.45+hash(i,106)*1.1);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
      grass.setColorAt(i,new T.Color().setHSL(.19+hash(i,107)*.05,.22,.28+hash(i,108)*.14));
    });
    grass.instanceMatrix.needsUpdate=true;grass.receiveShadow=true;grass.castShadow=false;
    grass.computeBoundingSphere();group.add(grass);grassCount+=placements.length;
  }
  const stoneGeometry=new T.IcosahedronGeometry(1,0);
  const stones=new T.InstancedMesh(stoneGeometry,k.material('#928d76'),320);
  for(let i=0;i<320;i++){
    const region=patches[i%patches.length];const a=hash(i,111)*Math.PI*2;
    const x=region[0]+Math.cos(a)*region[2]*.55,z=region[1]+Math.sin(a)*region[3]*.55;
    dummy.position.set(x,heightAt(x,z)+.1,z);dummy.rotation.set(hash(i,112),hash(i,113)*6,0);
    const s=.12+hash(i,114)*.45;dummy.scale.set(s*1.6,s*.6,s);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix);
  }
  stones.receiveShadow=true;stones.computeBoundingSphere();group.add(stones);
  // Soft grounding patches are independent of the moving sunlight's shadow map.
  const contactMap=canvasTexture(128,128,c=>{
    const g=c.createRadialGradient(64,64,5,64,64,62);g.addColorStop(0,'#16231d70');g.addColorStop(.5,'#16231d32');g.addColorStop(1,'#16231d00');c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const contacts=[[SETS.lab.x,SETS.lab.z,62,31],[SETS.hangar.x,SETS.hangar.z,61,43],[-486,205,26,26],[180,-62,13,9],[157,-108,14,10]];
  for(const [x,z,w,d] of contacts){
    const geo=new T.PlaneGeometry(w,d,12,8);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const xx=x+p.getX(i),zz=z+p.getZ(i);p.setXYZ(i,xx,heightAt(xx,zz)+.19,zz);}
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    mesh.name='soft foundation contact';group.add(mesh);
  }
  const fittings = new T.Group();scene.add(fittings);
  const metal=k.material('#697970'),copper=k.material('#b79a62'),cream=k.material('#e1d8b9');
  const lampMaterial=new T.MeshPhongMaterial({color:'#fff0cd',emissive:'#ffe1a2',emissiveIntensity:.6});
  // Hanging enamel workshop lamps and vent grilles, kept above the cutaway.
  const hy=heightAt(150,-80);
  for(const x of [134,150,166]){
    k.rod(fittings,[x,hy+22,-78],[x,hy+17,-78],.05,metal);
    k.mesh(fittings,new T.ConeGeometry(1.4,1,24,1,true),metal,x,hy+17,-78).rotation.x=Math.PI;
    k.mesh(fittings,new T.SphereGeometry(.45,12,8),lampMaterial,x,hy+16.6,-78);
  }
  for(const [x,z] of [[126,-67],[174,-67]]){
    for(let j=0;j<7;j++)k.box(fittings,x,hy+8+j*.36,z,.18,.09,3.3,metal);
  }
  // Precision instruments: dial panel, pressure tubing and exposed leads.
  const panel=new T.Group();panel.position.set(170,hy+3.4,-75);fittings.add(panel);
  k.box(panel,0,0,0,3.5,2.4,1,metal);
  for(const x of [-1,0,1]){
    const dial=k.mesh(panel,new T.CircleGeometry(.32,24),cream,x,.35,-.52);dial.rotation.y=Math.PI;
    k.rod(panel,[x,.35,-.55],[x+.15,.53,-.55],.018,k.material('#343b3b'));
    k.ball(panel,x,-.55,-.6,.11,.11,.08,copper);
  }
  for(let i=0;i<3;i++){
    k.rod(fittings,[166+i*.4,hy+3,-75],[166+i*.4,hy+1,-75],.06,copper);
    k.rod(fittings,[166+i*.4,hy+1,-75],[173,hy+1,-75+i*.25],.06,copper);
  }
  // Lab science table: feed jars, notebook, lamp, ceramic dishes.
  const ly=heightAt(-150,-355),table=new T.Group();table.position.set(-127,ly,-335);fittings.add(table);
  k.box(table,0,2,0,5,.3,2.5,k.material('#96784f'));
  for(const x of [-2,2])for(const z of [-.9,.9])k.box(table,x,1,z,.22,2,.22,metal);
  for(let i=0;i<3;i++){
    k.mesh(table,new T.CylinderGeometry(.3,.3,.8,16),cream,-1.7+i*.8,2.55,0);
    k.mesh(table,new T.CylinderGeometry(.33,.33,.1,16),copper,-1.7+i*.8,3,0);
  }
  k.box(table,1.1,2.2,.15,1.3,.12,1.4,k.material('#485d59'));
  k.rod(table,[2,2,0],[2,4,0],.06,metal);k.rod(table,[2,4,0],[1.3,4.3,0],.06,metal);
  k.mesh(table,new T.ConeGeometry(.45,.5,16),metal,1.2,4.2,0);
  batchStatic(fittings);
  return {stats:{grassTufts:grassCount,landscapeStones:320,workshopPracticalLamps:3},group};
}
