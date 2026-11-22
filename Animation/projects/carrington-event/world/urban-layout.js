/** One reservation model for visible streets, lots and traffic clearance.
 * All rectangles are [xmin,zmin,xmax,zmax] in the city's tangent frame. */
export const CITY_STREETS=[
 {a:[-145,0],b:[265,0],width:8},
 {a:[52,-128],b:[52,16],width:7},
 {a:[-12,-128],b:[-12,0],width:6},
 {a:[100,-128],b:[100,0],width:6},
 {a:[160,-128],b:[160,0],width:6},
 {a:[200,-165],b:[200,0],width:6},
 {a:[260,-165],b:[260,0],width:6},
 {a:[-34,-55],b:[265,-55],width:6},
 {a:[-34,-115],b:[265,-115],width:6},
];
export const SERVICE_LOTS=[
 {id:'hospital',x:-26,z:-11,w:10,d:8,h:5.8,color:0x648790},
 {id:'bank',x:32,z:-11,w:9,d:8,h:5.2,color:0x8b897b},
 {id:'water',x:17,z:-25,w:6,d:6},
 {id:'substation',x:13,z:-9,w:7,d:5},
];
const PROTECTED=[[-174,-100,-97,-39],[-101,-94,-38,-39],[-142,25,-108,62],[10,24,49,56]];
export const footprint=({x,z,w,d})=>[x-w/2,z-d/2,x+w/2,z+d/2];
export function overlaps(a,b,gap=0){return a[0]<b[2]+gap&&a[2]>b[0]-gap&&a[1]<b[3]+gap&&a[3]>b[1]-gap;}
export function streetBounds(s,margin=0){const h=s.width/2+margin;return [Math.min(s.a[0],s.b[0])-h,Math.min(s.a[1],s.b[1])-h,Math.max(s.a[0],s.b[0])+h,Math.max(s.a[1],s.b[1])+h];}
export function clearOfStreets(rect,margin=1.1){return !CITY_STREETS.some(s=>overlaps(rect,streetBounds(s,margin)));}
export function urbanLots(){
 const lots=[];
 for(const z of [-17,-37,-75,-96])for(const x of [-88,-67,-46,-26,9,30,76,122,144,184,224,244]){
  const p={id:`block:${x}:${z}`,x,z,w:8.3,d:10,h:7+((Math.abs(x*7+z*3))%13),color:[0x506b7d,0x7e837c,0x5e7c86,0x847868][Math.abs(x+z)%4]};
  const rect=footprint(p);
  if(!clearOfStreets(rect)||PROTECTED.some(q=>overlaps(rect,q,3))||SERVICE_LOTS.some(q=>overlaps(rect,footprint(q),2)))continue;
  lots.push(p);
 }
 // Civic quarter and connected low-rise neighbourhood, behind the skyline.
 for(const z of [-134,-154])for(const x of [0,22,76,122,144,184,224,244]){
  const p={id:`neighbourhood:${x}:${z}`,x,z,w:12,d:11,h:4+(Math.abs(z+x)%5),color:0x8b8270};
  if(clearOfStreets(footprint(p)))lots.push(p);
 }
 for(const x of [0,22,76,122,144,184,224,244])lots.push({id:`outer:${x}`,x,z:-176,w:12,d:10,h:4+(x%7),color:0x7c8775});
 return lots;
}
export const CITY_LOTS=urbanLots();
export function vehicleFootprint(position,yaw,length,width){
 const hx=(Math.abs(Math.cos(yaw))*length+Math.abs(Math.sin(yaw))*width)/2;
 const hz=(Math.abs(Math.sin(yaw))*length+Math.abs(Math.cos(yaw))*width)/2;
 return [position.x-hx,position.z-hz,position.x+hx,position.z+hz];
}
