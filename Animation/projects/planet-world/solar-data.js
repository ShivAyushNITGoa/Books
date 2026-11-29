// Illustrative orbital distances, sizes and speeds, NOT scientific scale.
export const PLANETS=Object.freeze([
 {name:'Mercury',color:'#a7a096',radius:.40,orbit:5.7,speed:.23,info:'The smallest planet, closest to the Sun.'},
 {name:'Venus',color:'#d5ad72',radius:.61,orbit:8,speed:.17,info:'A rocky planet wrapped in dense clouds.'},
 {name:'Earth',color:'#3b83ac',radius:.66,orbit:10.8,speed:.12,info:'Our ocean world, and the home of the river basin.'},
 {name:'Mars',color:'#b96b4d',radius:.5,orbit:13.5,speed:.095,info:'A cold, rust-coloured rocky planet.'},
 {name:'Jupiter',color:'#cba988',radius:1.4,orbit:19,speed:.05,info:'The largest planet, a banded gas giant.'},
 {name:'Saturn',color:'#d6bc87',radius:1.15,orbit:25,speed:.035,info:'A gas giant with a striking system of rings.'},
 {name:'Uranus',color:'#9ecad0',radius:.86,orbit:31,speed:.025,info:'An ice giant with a pale blue-green atmosphere.'},
 {name:'Neptune',color:'#537eb7',radius:.83,orbit:37,speed:.019,info:'A distant blue ice giant with powerful winds.'}
]);
export function planetPosition(planet,angle){return [Math.cos(angle)*planet.orbit,0,Math.sin(angle)*planet.orbit];}
