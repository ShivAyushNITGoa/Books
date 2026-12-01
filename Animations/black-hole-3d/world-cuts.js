import * as THREE from 'three';

// These are cameras in the SAME exterior coordinate world, not new ships or
// black holes. Each interval is a hard editorial cut; the ship's time-based
// trajectory and the background continue unaffected. The offsets are authored
// compositions, not spacecraft autopilot or physically integrated orbits.
const shots=[
 [0,1.2,'fallHook'],[1.2,2.4,'fallHook2'],[2.4,4.4,'wide'],[4.4,5.3,'side'],[5.3,6.2,'sensor'],[6.2,7.55,'hullDetail'],[7.55,9.7,'reveal'],
 [9.7,12,'hole'],[12,14.8,'rear'],[14.8,17.8,'wide'],[17.8,20.5,'nose'],
 [20.5,22.4,'chase'],[22.4,24.2,'probe'],[24.2,27.5,'hole'],[27.5,31.4,'hole2'],[31.4,33.1,'side'],[33.1,34.8,'hullDetail'],
 [34.8,38.2,'wide'],[38.2,41.5,'hole'],[41.5,44.5,'nose'],[44.5,47,'hole2'],
 [47,49.6,'chase'],[49.6,51.2,'fallHook'],[51.2,52.7,'fallHook2'],[52.7,56,'close'],[56,59.5,'wide'],
 [59.5,63,'top'],[63,66.4,'hole'],[66.4,70,'hole2'],[70,73.3,'reveal'],[73.3,77,'hole'],
 [84,87.2,'hole2'],[87.2,90,'hole'],[96,100,'reveal'],[100,104.5,'side'],
 [104.5,108,'hole2'],[108,111,'reveal'],[111,114.2,'hole'],[114.2,117.6,'hole2'],[117.6,119,'reveal'],[119,122,'hole2'],[122,125.5,'side'],
 [125.5,127.4,'rear'],[127.4,129.3,'probeReverse'],[129.3,132.7,'wide'],[132.7,134.3,'hole2'],[134.3,136,'engineDetail'],[136,137.5,'chase'],[137.5,139,'fallHook2'],
 [139,142,'nose'],[142,145,'reveal'],[153,157,'hole'],[157,162,'wide'],[162,168,'hole2'],
 [176,181,'chase'],[181,184,'engineDetail'],[184,188,'rear'],[188,193,'hole'],[193,198.5,'wide'],[205.8,210,'relay'],[210,213,'relay2'],[213,216,'relay'],
 [225,229.8,'relay'],[243,247,'close'],[247,251,'wide'],[251,253.2,'side'],[253.2,255,'antenna'],[255,260,'reveal'],
 [260,262,'hole'],[262,264,'probe'],[264,266,'nose'],[266,268,'fallHook'],[268,271.22,'wide'],[271.22,276,'side'],
 [276,282,'astronaut'],[282,287,'astronaut2'],[287,290,'astronaut'],
 [307,314.68,'astronaut2'],[327,332,'comparison'],[332,338,'comparison2'],[338,343.7,'wide'],
 [343.7,349,'hole2'],[349,354,'reveal'],[354,359,'hole'],[368,370.5,'wide'],[370.5,373,'probeReverse'],[373,377,'reveal'],
 [385,390,'side'],[390,395,'hole2'],[395,400,'close'],[400,404.747,'wide'],
 [423,429,'reveal'],[429,435,'schematic'],[443,449,'schematic2'],[449,454,'wide'],[454,459,'hole2'],[474,477,'schematic'],[477,480,'schematic2'],[480,484,'reveal'],
 [505,510,'schematic'],[510,515,'wide'],[515,517.5,'side'],[517.5,520,'engineDetail'],[520,523.946,'rear'],
 [523.946,528,'hole'],[528,531,'reveal'],[535.5,540,'close'],
 [540,543,'astronaut'],[543,546,'astronaut2'],[546,550,'wide'],[550,556,'hole2'],
 [563,568,'reveal'],[568,570,'fallHook2'],[570,572,'probe'],[572,577,'rear'],[577,581.427854,'wide']
];
// Offsets are oriented by the stable ship-to-hole radial direction, in Schwarzschild-radius units. Focus 0 looks at the ship;
// 1 aims at the coordinate origin (the background lens). In-shot dolly motion
// is small and deterministic; changing entries intentionally cuts the camera.
const layouts={
 fallHook:{a:[1.1,1.4,7],b:[.8,1.2,6.5],target:'traveller',fov:39},
 fallHook2:{a:[-4,1.7,-7],b:[-3.6,1.5,-6.5],target:'traveller',fov:42},
 probe:{a:[-4,3.2,9],b:[-3.5,2.9,8.5],target:'probe',fov:46},
 probeReverse:{a:[4,4,-9],b:[3.5,3.6,-8.5],target:'probe',fov:46},
 underside:{a:[-3,-3.8,-7.5],b:[-2.7,-3.2,-7],focus:.03,fov:42},
 highWide:{a:[-12,12,18],b:[-10.5,10.8,16.5],focus:.32,fov:43},
 wing:{a:[-7,1.6,5.5],b:[-6.4,1.5,5],target:'wing',fov:37},
 sensor:{a:[5,3.5,-6.5],b:[4.6,3.2,-6],target:'sensor',fov:39},
 docking:{a:[-4,3,8],b:[-3.5,2.7,7.2],target:'docking',fov:39},
 holeLow:{a:[-9,2,17],b:[-8,2.6,15],focus:1,fov:34},
 holeHigh:{a:[10,11,18],b:[9,10,16],focus:1,fov:36},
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
// An extra edit pass subdivides the longer holds. The second angle is chosen
// by subject, so diagrams, the observer and the craft stay motivated by story.
const reverseAngle={fallHook:'fallHook2',fallHook2:'fallHook',probe:'probeReverse',probeReverse:'probe',nose:'underside',wide:'highWide',side:'wing',hullDetail:'sensor',reveal:'highWide',hole:'holeLow',hole2:'holeHigh',rear:'docking',chase:'nose',close:'wing',top:'underside',engineDetail:'docking',antenna:'sensor',astronaut:'astronaut2',astronaut2:'astronaut',comparison:'comparison2',comparison2:'comparison',schematic:'schematic2',schematic2:'schematic',relay:'relay2',relay2:'relay'};
const editedShots=shots.flatMap(([start,end,layout])=>{
 const length=end-start,limit=start<60?2.5:3.5;
 if(length<limit)return [[start,end,layout]];
 const middle=Math.round((start+length*.52)*1000)/1000;
 return [[start,middle,layout],[middle,end,reverseAngle[layout]]];
});
export const worldCutList=editedShots.map(([start,end,layout],index)=>({start,end,layout,id:`world-${index+1}`}));
export function applyWorldCut(t,camera,look,ship,astronaut,relay,probe,traveller){
 const cut=worldCutList.find(s=>t>=s.start&&t<s.end);if(!cut)return null;
 const spec=layouts[cut.layout],u=THREE.MathUtils.smoothstep(t,cut.start,cut.end);
 const offset=new THREE.Vector3(...spec.a).lerp(new THREE.Vector3(...spec.b),u);
 let anchor=ship.position.clone();
 if(spec.target==='traveller')anchor.copy(traveller.position);
 else if(spec.target==='probe')anchor.copy(probe.position);
 else if(spec.target==='astronaut')anchor.copy(astronaut.position);
 else if(spec.target==='relay')anchor.copy(relay.position);
 else if(spec.target==='wing')anchor.add(new THREE.Vector3(-1.5,0,.5).applyQuaternion(ship.quaternion));
 else if(spec.target==='sensor')anchor.add(new THREE.Vector3(.55,.38,-.65).applyQuaternion(ship.quaternion));
 else if(spec.target==='docking')anchor.add(new THREE.Vector3(0,0,1.85).applyQuaternion(ship.quaternion));
 else if(spec.target==='engine')anchor.add(new THREE.Vector3(1.52,-.08,1.7).applyQuaternion(ship.quaternion));
 else if(spec.target==='hull')anchor.add(new THREE.Vector3(0,.35,-1).applyQuaternion(ship.quaternion));
 else if(spec.target==='antenna')anchor.add(new THREE.Vector3(0,1,.2).applyQuaternion(ship.quaternion));
 else if(spec.target==='comparison')anchor.add(new THREE.Vector3(0,2.55,0));
 else if(spec.target==='schematic')anchor.add(new THREE.Vector3(0,2.8,0));
 if(spec.target!=='relay')offset.applyAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(ship.position.x,ship.position.z));
 camera.position.copy(anchor).add(offset);
 if(spec.target){look.copy(anchor);if(spec.target==='probe')look.lerp(ship.position,.25);}else look.copy(ship.position).multiplyScalar(1-(spec.focus||0));
 return {id:cut.id,layout:cut.layout,fov:spec.fov};
}
