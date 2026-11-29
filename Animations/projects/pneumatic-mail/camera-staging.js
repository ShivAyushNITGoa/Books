// R08: permanent subjects that let the lens explain the story without racing
// fifty units to a different set for a two-second mechanism insert.
import {C,group,box,ball,tube,segment,ring,label,pipe,capsule,table,batch} from './three-kit.js';
export function cameraStaging(root){
 const lesson=group(root,[50,0,-1.35]);lesson.name='r08-history-pressure-demonstration';table(lesson,{w:2.8,d:.85,y:.98});pipe(lesson,[-1.3,1.36,0],[1.3,1.36,0],.30,{cut:true});
 const specimen=capsule(lesson,{cut:true,length:.76,radius:.19});specimen.position.set(0,1.36,0);specimen.userData.lid.position.x=.40;
 for(const x of[-.85,.85])box(lesson,C.iron,[x,1.10,0],[.14,.20,.42]);label(lesson,'CARRIER / AIR / SEAL',[0,.82,.46],2.5,.18);batch(lesson);
 const gauge=group(root,[-22.5,0,-4.15]);gauge.name='r08-dispatch-pressure-gauge';segment(gauge,C.brass,[0,1.65,0],[0,2.02,0],.028);const face=tube(gauge,C.paper,[0,2.12,.04],.19,.04);face.rotation.x=Math.PI/2;ring(gauge,C.brass,[0,2.12,.07],.19,.022,'z');segment(gauge,C.ink,[0,2.12,.09],[.10,2.23,.09],.01);for(let i=0;i<7;i++){const a=-1.2+i*.4;ball(gauge,C.ink,[Math.sin(a)*.15,2.12+Math.cos(a)*.15,.09],.010);}label(gauge,'PRESSURE / SUCTION',[0,2.49,.06],1.35,.16);batch(gauge);
 const van=group(root,[66,.16,.45]);van.name='r08-postal-motor-vehicle-display';
 box(van,C.teal,[-.35,1.03,0],[1.7,1.5,1.05],true);box(van,C.woodTop,[-.35,1.84,0],[1.9,.14,1.2],true);box(van,C.teal,[.98,.77,0],[.95,.65,1],true);box(van,C.ink,[1.49,.77,0],[.04,.48,.77]);for(let i=0;i<7;i++)box(van,C.steel,[1.52,.77,-.30+i*.10],[.018,.38,.025]);
 box(van,C.teal,[.61,1.22,0],[.52,1.05,1.05],true);box(van,C.woodTop,[.61,1.80,0],[.62,.14,1.15],true);
 box(van,C.iron,[0,.38,0],[3.0,.18,.91]);box(van,C.glass,[.53,1.29,.54],[.54,.49,.025]);box(van,C.glass,[.53,1.29,-.54],[.54,.49,.025]);box(van,C.glass,[.89,1.33,0],[.03,.53,.93]);
 for(const x of[-.88,.98])for(const z of[-.58,.58]){const wheel=tube(van,C.ink,[x,.34,z],.34,.16);wheel.rotation.x=Math.PI/2;ring(van,C.steel,[x,.34,z+(z>0?.085:-.085)],.19,.035,'z');}
 for(const z of[-.37,.37]){const light=tube(van,C.cream,[1.55,.91,z],.085,.06);light.rotation.z=Math.PI/2;}
 label(van,'POST',[-.48,1.12,.54],1.05,.32);label(van,'ILLUSTRATIVE MOTOR POST',[-.2,.15,.72],2.6,.16);batch(van);
 return {lesson,gauge,van,specimen};
}
