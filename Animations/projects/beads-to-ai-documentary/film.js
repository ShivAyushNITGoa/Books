// Dimensional Books actors inside the studio's reusable dressed/inked world.
import {THREE,V3,run} from 'engine/core.js';
import {makeStage} from 'engine/stage.js';
import {Actor} from '/engine/dimensional/actor.js';
import {heroSet,withLook} from './sets.js';
const stage=makeStage({mood:withLook('day','indoor'),fov:48});
heroSet(stage.scene,{title:'IDEAS INTO MOTION',seed:7});
const lead=new Actor(stage.scene,{id:'engineer',color:0x2f9e9a,hair:0x513a29,scale:.55,facing:0,route:[[0,-.8,-1.3,0],[3,.4,-1.3,0],[5,.4,-1.3,0]],actions:[{start:3,end:5,kind:'work'}]});
const point=new THREE.Vector3();
run({shots:[{start:0,end:5,stage,type:'twoshot',marks:{engineer:{get:()=>lead.head.getWorldPosition(point),R:.48*.55,hero:true,w:[.08,.65]}},update(t){
 lead.update(t);
 // Motive: approach the workbench, then settle closer to the face; no arbitrary orbit.
 stage.camera.position.set(2.8-t*.16,1.7,3.5-t*.24);stage.camera.lookAt(.0,1.0,-1.4);stage.frame();
}}],captions:[[0,'Ideas into motion'],[1.6,'Dimensional characters'],[3.2,'A shared studio']],music:{on:false}});
