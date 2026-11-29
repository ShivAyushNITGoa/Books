import * as T from '../assets/vendor/three.module.js';
import {heightAt} from './terrain.js';
// Small stylised, non-solid birds; they bob and move their wings on a fixed perch.
export function createWildlifeModels(scene,birds){
 const models=new Map(),bodyGeometry=new T.IcosahedronGeometry(1,1),wingGeometry=new T.ConeGeometry(1,1,5),perchGeometry=new T.CylinderGeometry(.5,.7,1,8),beakGeometry=new T.ConeGeometry(1,1,5),perch=new T.MeshStandardMaterial({color:'#80715b'}),beak=new T.MeshStandardMaterial({color:'#d6a85e'}),colors={meadow:'#a57d55',snow:'#dfdfd4',jungle:'#5e9b68'};
 for(const bird of birds){const root=new T.Group();root.position.set(bird.x,heightAt(bird.x,bird.z),bird.z);root.userData.wildlifeId=bird.id;scene.add(root);const stone=new T.Mesh(perchGeometry,perch);stone.position.y=.45;stone.scale.set(1.2,.9,1.2);root.add(stone);
  const animated=new T.Group();animated.position.y=1.5;root.add(animated);const material=new T.MeshStandardMaterial({color:colors[bird.id],roughness:.9}),body=new T.Mesh(bodyGeometry,material);body.scale.set(.65,.55,.9);animated.add(body);const head=new T.Mesh(bodyGeometry,material);head.position.set(0,.42,.55);head.scale.set(.42,.42,.42);animated.add(head);const bill=new T.Mesh(beakGeometry,beak);bill.rotation.x=Math.PI/2;bill.position.set(0,.38,.98);bill.scale.set(.2,.4,.2);animated.add(bill);
  const wings=[];for(const side of [-1,1]){const pivot=new T.Group();pivot.position.set(side*.45,.15,0);animated.add(pivot);const wing=new T.Mesh(wingGeometry,material);wing.position.set(side*.45,0,0);wing.rotation.z=side*Math.PI/2;wing.scale.set(.36,1.1,.25);pivot.add(wing);wings.push(pivot);}models.set(bird.id,{root,animated,wings});
 }
 return {models,animate(time){for(const [i,bird] of birds.entries()){const m=models.get(bird.id),beat=Math.sin(time*3+i)*.18;m.animated.position.y=1.5+Math.sin(time*1.8+i)*.06;m.wings[0].rotation.z=beat;m.wings[1].rotation.z=-beat;}}};
}
