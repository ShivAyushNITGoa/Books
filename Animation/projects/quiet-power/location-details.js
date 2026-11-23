/* Set dressing for the seven actual 3D locations. These props are deliberately
 * placed on the back wall, floor or table edges to preserve character sightlines. */
import * as THREE from '/vendor/three.module.js';
const palette={ink:0x303033,wood:0x9e7051,paper:0xffefcb,blue:0x77b6d0,coral:0xe79077,yellow:0xe8c86d,green:0x8cb19b};
const materials=new Map();
function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.92}));return materials.get(color)}
const outline=new THREE.LineBasicMaterial({color:0x38302d,transparent:true,opacity:.8,toneMapped:false});
function box(g,x,y,z,w,h,d,c,edges=true){const geo=new THREE.BoxGeometry(w,h,d),m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);if(Math.min(w,h,d)>.045)m.userData.collision='set dressing';if(edges&&Math.min(w,h,d)>.045)m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),outline));g.add(m);return m}
function ball(g,x,y,z,r,c){const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),mat(c));m.position.set(x,y,z);g.add(m);return m}
function tube(g,x,y,z,r,h,c){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),mat(c));m.position.set(x,y,z);m.userData.collision='cylinder prop';g.add(m);return m}
function disk(g,x,y,z,r,c){const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),mat(c));m.position.set(x,y,z);g.add(m);return m}
function mug(g,x,z,color){tube(g,x,1.31,z,.12,.20,color);tube(g,x,1.415,z,.1,.012,0x493c35);const handle=new THREE.Mesh(new THREE.TorusGeometry(.07,.018,8,16),mat(color));handle.position.set(x+.12,1.32,z);g.add(handle)}
function books(g,x,y,z){for(let i=0;i<4;i++){const w=.62-i*.05;const item=box(g,x+(i%2)*.03,y+i*.09,z,w,.075,.38,[palette.blue,palette.coral,palette.yellow,palette.green][i]);item.rotation.y=(i%2?1:-1)*.08}}
function art(g,x,y,z,type){
 box(g,x,y,z,1.45,1.12,.1,palette.ink);box(g,x,y,z+.065,1.31,.98,.04,palette.paper);
 if(type==='chart'){
  for(let i=0;i<4;i++)box(g,x-.43+i*.26,y-.22+(i%3)*.10,z+.10,.13,.20+(i%3)*.20,.02,[palette.coral,palette.blue,palette.green,palette.yellow][i],false);
  box(g,x,y-.32,z+.11,1.05,.025,.015,palette.ink,false);
 }else if(type==='landscape'){
  box(g,x,y+.03,z+.10,1.15,.63,.025,0x9cced1,false);disk(g,x+.32,y+.18,z+.13,.12,0xffd779);
  box(g,x,y-.20,z+.13,1.16,.20,.02,0x86b599,false);box(g,x-.28,y-.10,z+.15,.12,.27,.02,0x6b8b72,false);ball(g,x-.28,y+.05,z+.17,.14,0x659a78);
 }else{
  for(let i=0;i<6;i++){let bx=x-.45+(i%3)*.45,by=y+.25-Math.floor(i/3)*.43;box(g,bx,by,z+.12,.30,.25,.03,[palette.coral,palette.blue,palette.green,palette.yellow][i%4]);box(g,bx,by+.09,z+.15,.14,.025,.02,palette.paper,false)}
 }
}
function clock(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);g.userData.visualGuard='clock';parent.add(g);disk(g,0,0,0,.39,palette.ink);disk(g,0,0,.025,.35,palette.paper);for(let i=0;i<12;i++){let a=i*Math.PI/6;ball(g,Math.sin(a)*.27,Math.cos(a)*.27,.05,.018,palette.ink)}box(g,0,.09,.06,.028,.19,.02,palette.ink,false);box(g,.08,0,.065,.17,.028,.02,palette.ink,false)}
function rug(g,x,z,w,d){box(g,x,.025,z,w,.025,d,0x9e6d69,false);box(g,x,.041,z,w-.18,.012,d-.18,0xe4ba77,false);box(g,x,.05,z,w-.27,.012,d-.27,0x729f9e,false);for(let i=-1;i<=1;i++)box(g,x+i*.65,.059,z,.3,.01,.3,0xe8d39c,false).rotation.y=Math.PI/4}
function posterNote(g,x,y,z,c){box(g,x,y,z,.32,.3,.035,c);box(g,x,y+.095,z+.025,.13,.035,.02,palette.ink,false);for(let i=0;i<2;i++)box(g,x,y+.01-i*.07,z+.025,.21-i*.04,.016,.02,palette.ink,false)}
function flower(g,x,z,c){tube(g,x,.26,z,.14,.45,0xb57a60);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(g,x+Math.cos(a)*.14,.64,z+Math.sin(a)*.12,.10,c)}ball(g,x,.68,z,.07,0xf4d077)}
export function decorateLocation(g,place){
 if(place==='office'){
  // A pinboard and stationary desk clearly identify the everyday workspace.
  art(g,0,3.05,-4.59,'notes');clock(g,-4.75,4.8,-4.66);mug(g,-.65,-1.24,palette.coral);
  // Low papers keep the desktop detailed without obscuring the listener.
  for(let i=0;i<3;i++)box(g,.35+i*.22,1.235,-1.18,.26,.015,.3,[palette.paper,palette.blue,palette.yellow][i],false);
  posterNote(g,2.0,3.7,-4.68,palette.yellow);posterNote(g,-2.0,3.7,-4.68,palette.blue);
 }else if(place==='meeting'){
  // A clock, project materials and papers dress a collaborative meeting room.
  clock(g,-.65,4.8,-4.65);posterNote(g,4.05,3.45,-4.65,palette.yellow);posterNote(g,4.5,3.45,-4.65,palette.blue);
  mug(g,-.65,-.96,palette.blue);
  for(let i=0;i<4;i++)box(g,-.1+i*.28,1.245,.15,.22,.015,.25,[palette.paper,palette.blue,palette.yellow,palette.paper][i],false);
 }else if(place==='studio'){
  // A maker's wall of references, a laptop and colored storage separate the studio.
  art(g,-.55,3.35,-4.65,'notes');posterNote(g,4.2,3.65,-4.64,palette.coral);posterNote(g,4.65,3.65,-4.64,palette.yellow);
  books(g,1.6,1.26,-1.15);mug(g,-1.55,-1.18,palette.yellow);
  for(let i=0;i<3;i++){box(g,3.8+i*.55,.45,-3.55,.47,.85,.55,[palette.blue,palette.yellow,palette.coral][i]);box(g,3.8+i*.55,.57,-3.24,.22,.04,.04,palette.ink)}
 }else if(place==='corridor'){
  // Wayfinding, framed pictures and architectural sconces make a passage legible.
  for(let x of [-15,0,15]){box(g,x,3.95,-3.83,1.9,.35,.07,palette.ink);box(g,x,3.95,-3.77,1.73,.23,.03,palette.yellow);for(let i=0;i<4;i++)box(g,x-.48+i*.31,3.95,-3.74,.18,.03,.015,0x716053,false)}
  art(g,-2.6,3.25,-3.82,'landscape');art(g,2.7,3.25,-3.82,'chart');
  for(let x of [-4.5,4.5]){box(g,x,2.55,-3.76,.2,.45,.10,palette.ink);ball(g,x,2.58,-3.65,.14,0xffdb8d)}
 }else if(place==='atrium'){
  // A light, planted lobby with a display and patterned runner.
  art(g,0,3.55,-4.65,'landscape');clock(g,4.85,4.8,-4.65);flower(g,-2.4,-3.7,palette.yellow);flower(g,2.4,-3.7,palette.coral);
  rug(g,0,1.4,3.6,1.4);
 }else if(place==='courtyard'){
  // Garden beds and the tiled path suggest open air beyond the glass facade.
  for(const x of [-4.4,-3.8,3.8,4.4])flower(g,x,-3.9,x<0?0xefb767:0xe8918c);
  for(let i=-2;i<=2;i++)box(g,i*1.05,.025,2.85,.78,.035,.65,0xc7b793);
  box(g,0,4.15,-5.12,5.2,.22,.15,0xeac788);for(let i=-2;i<=2;i++)box(g,i*.95,4.0,-5.04,.55,.18,.08,i%2?palette.coral:palette.paper);
 }else if(place==='home'){
  // Domestic textiles, picture wall and shelf replace the office vocabulary.
  rug(g,0,1.5,4.8,2.3);art(g,2.4,2.85,-4.58,'landscape');clock(g,4.4,4.8,-4.65);
  box(g,-.85,.97,-2.78,.7,.48,.20,palette.yellow);box(g,.85,.97,-2.78,.7,.48,.20,palette.blue);
  for(let i=0;i<3;i++)box(g,.85,.98+(i-1)*.12,-2.67,.45,.025,.025,palette.paper,false);
  books(g,3.7,1.26,.35);mug(g,4.12,.35,palette.blue);
  box(g,-5,2.7,-4.62,.36,2.8,.15,0xd6ab83);box(g,-1.78,2.7,-4.62,.36,2.8,.15,0xd6ab83);
 }
}
