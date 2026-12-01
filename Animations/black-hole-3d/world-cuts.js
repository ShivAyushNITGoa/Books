import * as THREE from 'three';

// These are cameras in the SAME exterior coordinate world, not new ships or
// black holes. Each interval is a hard editorial cut; the ship's time-based
// trajectory and the background continue unaffected. The offsets are authored
// compositions, not spacecraft autopilot or physically integrated orbits.
const shots=[
 [0,2.4,'nose'],[2.4,4.4,'wide'],[4.4,6.2,'side'],[6.2,7.55,'hullDetail'],[7.55,9.7,'reveal'],
 [9.7,12,'hole'],[12,14.8,'rear'],[14.8,17.8,'wide'],[17.8,20.5,'nose'],
 [20.5,24.2,'chase'],[24.2,27.5,'hole'],[27.5,31.4,'hole2'],[31.4,33.1,'side'],[33.1,34.8,'hullDetail'],
 [34.8,38.2,'wide'],[38.2,41.5,'hole'],[41.5,44.5,'nose'],[44.5,47,'hole2'],
 [47,49.6,'chase'],[49.6,51.2,'side'],[51.2,52.7,'hullDetail'],[52.7,56,'close'],[56,59.5,'wide'],
 [59.5,63,'top'],[63,66.4,'hole'],[66.4,70,'hole2'],[70,73.3,'reveal'],[73.3,77,'hole'],
 [84,87.2,'hole2'],[87.2,90,'hole'],[96,100,'reveal'],[100,104.5,'side'],
 [104.5,108,'hole2'],[108,111,'reveal'],[111,114.2,'hole'],[114.2,117.6,'hole2'],[117.6,119,'reveal'],[119,122,'hole2'],[122,125.5,'side'],
 [125.5,129.3,'rear'],[129.3,132.7,'wide'],[132.7,134.3,'hole2'],[134.3,136,'engineDetail'],[136,139,'chase'],
 [139,142,'nose'],[142,145,'reveal'],[153,157,'hole'],[157,162,'wide'],[162,168,'hole2'],
 [176,181,'chase'],[181,184,'engineDetail'],[184,188,'rear'],[188,193,'hole'],[193,198.5,'wide'],[205.8,210,'relay'],[210,213,'relay2'],[213,216,'relay'],
 [225,229.8,'relay'],[243,247,'close'],[247,251,'wide'],[251,253.2,'side'],[253.2,255,'antenna'],[255,260,'reveal'],
 [260,264,'hole'],[264,268,'nose'],[268,271.22,'wide'],[271.22,276,'side'],
 [276,282,'astronaut'],[282,287,'astronaut2'],[287,290,'astronaut'],
 [307,314.68,'astronaut2'],[327,332,'comparison'],[332,338,'comparison2'],[338,343.7,'wide'],
 [343.7,349,'hole2'],[349,354,'reveal'],[354,359,'hole'],[368,373,'wide'],[373,377,'reveal'],
 [385,390,'side'],[390,395,'hole2'],[395,400,'close'],[400,404.747,'wide'],
 [423,429,'reveal'],[429,435,'schematic'],[443,449,'schematic2'],[449,454,'wide'],[454,459,'hole2'],[474,477,'schematic'],[477,480,'schematic2'],[480,484,'reveal'],
 [505,510,'schematic'],[510,515,'wide'],[515,517.5,'side'],[517.5,520,'engineDetail'],[520,523.946,'rear'],
 [523.946,528,'hole'],[528,531,'reveal'],[535.5,540,'close'],
 [540,543,'astronaut'],[543,546,'astronaut2'],[546,550,'wide'],[550,556,'hole2'],
 [563,568,'reveal'],[568,572,'side'],[572,577,'rear'],[577,581.427854,'wide']
];
// Offsets are oriented by the stable ship-to-hole radial direction, in Schwarzschild-radius units. Focus 0 looks at the ship;
// 1 aims at the coordinate origin (the background lens). In-shot dolly motion
// is small and deterministic; changing entries intentionally cuts the camera.
const layouts={
 nose:{a:[-4,2.4,-7.4],b:[-3.5,2.1,-6.5],focus:.02,fov:41},
 engineDetail:{a:[3.8,2.2,6.2],b:[3.3,1.9,5.8],target:'engine',fov:37},
 hullDetail:{a:[-4.3,2.8,-6],b:[-3.8,2.4,-5.5],target:'hull',fov:38},
 antenna:{a:[5,3.6,7],b:[4.5,3.2,6.5],target:'antenna',fov:40},
 close:{a:[3.8,2.6,6.7],b:[3.3,2.3,6.0],focus:.015,fov:39},
 side:{a:[-9,3,4.6],b:[-8,2.7,3.9],focus:.025,fov:41},
 rear:{a:[3.8,2.5,9.2],b:[3.1,2.3,8.5],focus:.03,fov:42},
 chase:{a:[-.8,2.8,11],b:[.4,2.4,9.8],focus:.11,fov:43},
 wide:{a:[10,5,17],b:[8.6,4.4,15],focus:.07,fov:44},
 top:{a:[1,11,6],b:[-.5,9.5,5],focus:.03,fov:46},
 reveal:{a:[7,5,16],b:[6,4.5,14],focus:.75,fov:39},
 hole:{a:[9,6,18],b:[8,5.5,16],focus:1,fov:33},
 hole2:{a:[-10,7,17],b:[-8,6.2,15],focus:1,fov:36},
 astronaut:{a:[7,3,8],b:[6.3,2.8,7],target:'astronaut',fov:39},
 astronaut2:{a:[-7,4,8],b:[-6.2,3.4,7],target:'astronaut',fov:42},
 comparison:{a:[8,4,11],b:[7.3,3.8,10],target:'comparison',fov:40},
 comparison2:{a:[-8,4,11],b:[-7,3.5,10],target:'comparison',fov:42},
 schematic:{a:[8,4.5,12],b:[7,4,11],target:'schematic',fov:40},
 schematic2:{a:[-8,4.5,12],b:[-7,4,11],target:'schematic',fov:42},
 relay:{a:[9,6,13],b:[8,5,12],target:'relay',fov:40},
 relay2:{a:[-9,5,13],b:[-8,4.5,12],target:'relay',fov:42}
};
export const worldCutList=shots.map(([start,end,layout],index)=>({start,end,layout,id:`world-${index+1}`}));
export function applyWorldCut(t,camera,look,ship,astronaut,relay){
 const cut=worldCutList.find(s=>t>=s.start&&t<s.end);if(!cut)return null;
 const spec=layouts[cut.layout],u=THREE.MathUtils.smoothstep(t,cut.start,cut.end);
 const offset=new THREE.Vector3(...spec.a).lerp(new THREE.Vector3(...spec.b),u);
 let anchor=ship.position.clone();
 if(spec.target==='astronaut')anchor.copy(astronaut.position);
 else if(spec.target==='relay')anchor.copy(relay.position);
 else if(spec.target==='engine')anchor.add(new THREE.Vector3(1.52,-.08,1.7).applyQuaternion(ship.quaternion));
 else if(spec.target==='hull')anchor.add(new THREE.Vector3(0,.35,-1).applyQuaternion(ship.quaternion));
 else if(spec.target==='antenna')anchor.add(new THREE.Vector3(0,1,.2).applyQuaternion(ship.quaternion));
 else if(spec.target==='comparison')anchor.add(new THREE.Vector3(0,2.55,0));
 else if(spec.target==='schematic')anchor.add(new THREE.Vector3(0,2.8,0));
 if(spec.target!=='relay')offset.applyAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(ship.position.x,ship.position.z));
 camera.position.copy(anchor).add(offset);
 if(spec.target)look.copy(anchor);else look.copy(ship.position).multiplyScalar(1-(spec.focus||0));
 return {id:cut.id,layout:cut.layout,fov:spec.fov};
}
