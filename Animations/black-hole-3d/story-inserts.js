import * as THREE from 'three';

// Illustrative, independent cutaways: these are not additional geodesic or
// hydrodynamic simulations. The exterior ray-traced scene remains separate.
export function makeStoryInserts(renderer) {
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,16/9,.1,500);
 scene.background=new THREE.Color(0x030711);
 scene.add(new THREE.HemisphereLight(0xa4d9ff,0x15111c,1.2));
 const lamp=new THREE.DirectionalLight(0xb5d8ff,2.3);lamp.position.set(4,7,9);scene.add(lamp);
 const amber=new THREE.PointLight(0xffa360,60,80);amber.position.set(-4,2,4);scene.add(amber);
 const groups=[]; const active=(id)=>{const g=new THREE.Group();g.visible=false;scene.add(g);groups[id]=g;return g;};
 const basic=(c,opacity=1)=>new THREE.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,depthWrite:opacity===1});
 const metal=new THREE.MeshStandardMaterial({color:0x607789,metalness:.75,roughness:.4});
 const dark=new THREE.MeshStandardMaterial({color:0x162332,metalness:.6,roughness:.55});
 const glow=basic(0x83d4f0), gold=basic(0xffb77b), black=basic(0x020408);
 const copper=new THREE.MeshStandardMaterial({color:0xa66d50,metalness:.75,roughness:.5});
 const box=new THREE.BoxGeometry(1,1,1), orb=new THREE.SphereGeometry(1,24,16), ring=new THREE.TorusGeometry(1,.024,8,100);
 function part(g,geo,mat,pos,scale=[1,1,1]){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...scale);g.add(m);return m;}
 function line(g,pts,c=0x6eafca,opacity=.7){const m=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:c,transparent:true,opacity,depthWrite:false}));g.add(m);return m;}
 function seeded(i){let x=Math.sin(i*127.1+31.7)*43758.5453;return x-Math.floor(x);}
 // Distant procedural stars: decorative, not a map of the real sky.
 const stars=[];for(let i=0;i<1600;i++){let z=seeded(i+2)*2-1,a=seeded(i+17)*Math.PI*2,r=110+25*seeded(i+93),q=Math.sqrt(1-z*z);stars.push(r*q*Math.cos(a),r*z,r*q*Math.sin(a));}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(stars,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xa8cce9,size:.3,sizeAttenuation:true})));
 // Flight deck insert: a constructed spacecraft interior, not a real vehicle.
 const cockpit=active('cockpit');
 part(cockpit,box,dark,[0,-2.05,0],[11,1.2,3]);
 part(cockpit,box,metal,[0,-1.1,-.7],[8,.12,2.8]);
 for(const s of [-1,1]){let beam=part(cockpit,box,metal,[s*4.0,1,-1],[.24,6,.22]);beam.rotation.z=s*.35;part(cockpit,box,dark,[s*2.8,-.95,-.3],[2.3,.2,1.4]);for(let x=0;x<6;x++)for(let y=0;y<3;y++)part(cockpit,box,(x+y)%3===0?gold:glow,[s*2.8+(x-2.5)*.28,-.82,-.8+y*.35],[.11,.04,.12]);}
 const display=part(cockpit,box,basic(0x0a2638),[0,-.63,-.4],[2.5,.08,1.5]);for(let i=0;i<6;i++)line(cockpit,[[-1.1,-.57,-.95+i*.17],[1.1,-.57,-.95+i*.17]],0x4293a7,.5);
 part(cockpit,box,dark,[0,2.9,-1],[8.5,.35,.35]);
 // Conceptual lensing: curvature grid is a pedagogical graphic, not spacetime itself.
 const lens=active('lens');part(lens,orb,black,[0,0,0],[1.3,1.3,1.3]);let lr=part(lens,ring,gold,[0,0,.03],[1.38,1.38,1.38]);
 for(let j=-7;j<=7;j++)for(const axis of [0,1]){let pts=[];for(let k=-40;k<=40;k++){let u=k*.18,v=j*.42,r=Math.sqrt(u*u+v*v),bend=.85*Math.exp(-r*.65);pts.push(axis?[v,u,-bend]:[u,v,-bend]);}line(lens,pts,0x4f9bb6,.48);}
 // Gas close-up: seeded point clouds in a thick, rotating disk around a dark sphere.
 const disk=active('disk');part(disk,orb,black,[0,0,0],[1.05,1.05,1.05]);const dust=[],colors=[];for(let i=0;i<4200;i++){let r=1.4+5.4*Math.pow(seeded(i+100),1.4),a=i*2.399963,y=(seeded(i+500)-.5)*.24*(r/2);dust.push(r*Math.cos(a),y,r*Math.sin(a));let hot=1-(r-1.4)/5.4;colors.push(1,.26+.53*hot,.08+.55*hot);}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dust,3));dg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const diskDust=new THREE.Points(dg,new THREE.PointsMaterial({vertexColors:true,size:.075,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));disk.add(diskDust);
 for(let r=1.5;r<5.8;r+=.45){let h=part(disk,ring,basic(0xffb979,.28),[0,0,0],[r,r,r]);h.rotation.x=Math.PI/2;}
 // Horizon causal diagram: arrows indicate future directions qualitatively.
 const horizon=active('horizon');part(horizon,orb,black,[0,0,0],[1.6,1.6,1.6]);for(let j=0;j<3;j++){let h=part(horizon,ring,basic(0x7fc9e7,.8),[0,0,0],[1.65,1.65,1.65]);h.rotation.set(j===1?Math.PI/2:0,j===2?Math.PI/2:0,0);}
 for(let j=0;j<14;j++){let a=j*Math.PI*2/14,dir=new THREE.Vector3(-Math.cos(a),-Math.sin(a),0),origin=new THREE.Vector3(Math.cos(a)*3.5,Math.sin(a)*3.5,0);horizon.add(new THREE.ArrowHelper(dir,origin,1.1,0xe7ad78,.22,.13));}
 // Observer/faller comparison: clock faces, light packets and distance.
 const clocks=active('clocks');const hands=[];for(const x of [-2.5,2.5]){part(clocks,orb,dark,[x,0,0],[1.45,1.45,.16]);part(clocks,ring,glow,[x,0,.19],[1.35,1.35,1]);for(let j=0;j<12;j++){let a=j*Math.PI/6;part(clocks,orb,glow,[x+1.16*Math.sin(a),1.16*Math.cos(a),.2],[.045,.045,.035]);}const hand=new THREE.Group();hand.position.set(x,0,.23);clocks.add(hand);part(hand,box,gold,[0,.42,0],[.07,.84,.04]);hands.push(hand);}for(let j=0;j<7;j++)part(clocks,orb,basic(0xffbd83),[-1.15+j*.38,-2,0],[.05,.05,.05]);
 // Unknown interior: wireframe forms mark limits of the theory only.
 const theory=active('theory');for(let j=0;j<9;j++){const rr=1+j*.25;const h=part(theory,ring,basic(j%2?0x66a8d0:0xe4aa79,.6),[0,0,0],[rr,rr,rr]);h.rotation.set(j*.38,j*.47,j*.12);}const nodes=[];for(let i=0;i<90;i++){let a=seeded(i+2)*Math.PI*2,b=seeded(i+20)*Math.PI*2,r=2.5+seeded(i+9)*2;nodes.push(r*Math.cos(a)*Math.sin(b),r*Math.cos(b),r*Math.sin(a)*Math.sin(b));}let ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.Float32BufferAttribute(nodes,3));theory.add(new THREE.Points(ng,new THREE.PointsMaterial({color:0x85cbe6,size:.08})));
 // Imagined galaxies, stars and a planetary silhouette: not future predictions.
 const future=active('future');for(const [cx,cy,s,seed] of [[-2.3,.3,1.2,1],[1.8,-.4,.95,2]]){let p=[],col=[];for(let i=0;i<1600;i++){let r=2.4*Math.sqrt(seeded(i+seed*100)),a=r*2.2+(i%3)*Math.PI*2/3+(seeded(i+seed*200)-.5)*.8;p.push(cx+s*r*Math.cos(a),cy+s*r*Math.sin(a)*.5,(seeded(i+500)-.5)*.25);col.push(1,.65+seeded(i+30)*.3,.45+seeded(i+30)*.5);}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));future.add(new THREE.Points(geo,new THREE.PointsMaterial({size:.06,vertexColors:true,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})));}part(future,orb,dark,[3,-2,1],[.55,.55,.55]);
 // Information and evaporation: abstract packets, not a pair-production model.
 const info=active('info');part(info,orb,black,[0,0,0],[1.3,1.3,1.3]);part(info,ring,gold,[0,0,.05],[1.4,1.4,1.4]);const bits=[];for(let i=0;i<70;i++){let a=i*2.399963,r=1.8+seeded(i+8)*2.8;bits.push(part(info,new THREE.OctahedronGeometry(.065),i%3?glow:gold,[r*Math.cos(a),r*Math.sin(a),.5*(seeded(i)-.5)]));}
 // Telescope and lensed shadow: the disk is a stylized model, not a photograph.
 const observation=active('observation');part(observation,orb,black,[2,1,-2],[1.1,1.1,1.1]);let obring=part(observation,ring,gold,[2,1,-1.9],[1.2,1.2,1.2]);for(let i=0;i<18;i++){let a=i*Math.PI*2/18;line(observation,[[-3,-1,0],[-3+1.3*Math.cos(a),-1+1.3*Math.sin(a),-.3],[-3+.5*Math.cos(a),-1+.5*Math.sin(a),1]],0x7195a7,.8);}part(observation,ring,metal,[-3,-1,-.3],[1.3,1.3,1.3]);part(observation,orb,glow,[-3,-1,1],[.18,.18,.18]);part(observation,box,metal,[-3,-2.2,0],[.22,2.3,.22]);
 // Thruster visualizes a failed escape attempt only as a narrative schematic;
 // an engine alone is not evidence of an actual trajectory across a horizon.
 const engine=active('engine');part(engine,box,metal,[0,0,0],[3,2.0,2.7]);
 const cylinder=new THREE.CylinderGeometry(1,1,1,32);
 for(const x of [-.85,.85]){let pod=part(engine,cylinder,dark,[x,0,1.3],[.54,2.8,.54]);pod.rotation.x=Math.PI/2;let rim=part(engine,ring,metal,[x,0,2.75],[.52,.52,.52]);let nozzle=part(engine,orb,glow,[x,0,2.8],[.32,.32,.08]);for(let j=0;j<10;j++){let a=j*Math.PI/5;part(engine,box,copper,[x+.5*Math.cos(a),.5*Math.sin(a),1.6],[.05,.05,1.5]);}}
 for(let i=0;i<55;i++){let x=i%2?-.85:.85,z=3+seeded(i+51)*2.4;part(engine,orb,basic(i%3?0x81c9ee:0xffc68a,.65),[x+(seeded(i)-.5)*.6,(seeded(i+7)-.5)*.6,z],[.03,.03,.1]);}
 const station=active('station');part(station,box,metal,[0,0,0],[2.4,1.5,1.6]);part(station,box,dark,[0,.85,0],[1.7,.25,1.2]);for(const x of [-1,1]){part(station,box,metal,[x*1.6,0,0],[1,.13,.2]);part(station,box,dark,[x*3.15,0,0],[2.2,.12,1.5]);for(let j=0;j<9;j++)part(station,box,glow,[x*(2.12+j*.25),.07,0],[.015,.015,1.45]);for(let j=0;j<4;j++)part(station,box,metal,[x*3.15,.08,-.6+j*.4],[2.15,.02,.02]);}part(station,ring,metal,[0,0,1.05],[.65,.65,.65]);part(station,orb,glow,[0,0,1.1],[.18,.18,.08]);for(let j=0;j<16;j++){let a=j*Math.PI/8;line(station,[[0,1.2,0],[.7*Math.cos(a),2+.18*Math.sin(a),.7*Math.sin(a)]],0x80b2ce,.65);}
 const masses=active('masses');for(const [x,r] of [[-2,.56],[2,1.15]]){part(masses,orb,black,[x,0,0],[r,r,r]);part(masses,ring,x<0?gold:glow,[x,0,.05],[r,r,r]);let len=x<0?1:.4;for(const sign of [-1,1])masses.add(new THREE.ArrowHelper(new THREE.Vector3(0,sign,0),new THREE.Vector3(x,sign*(r+.13),0),len,x<0?0xffb77b:0x83d4f0,.18,.1));}
 const shots=[
  [0.2,7.5,'cockpit','FLIGHT DECK','An imagined spacecraft interior'],
  [77,84,'lens','GRAVITATIONAL LENSING','Conceptual grid · not a literal spacetime surface'],
  [111,119,'disk','ACCRETION FLOW','Stylized hot gas · not a fluid simulation'],
  [145,153,'horizon','EVENT HORIZON','Schematic boundary · arrows show example inward paths'],
  [181,188,'engine','NO ENGINE CAN REVERSE THE CROSSING','Illustrative propulsion · no simulated horizon escape'],
  [210,216,'station','THE DISTANT OBSERVER','A relay receives signals · schematic timing'],
  [236,243,'clocks','TWO PERSPECTIVES','Illustrative clocks · not computed rates'],
  [320,327,'masses','BLACK HOLE SIZE & TIDES','Comparison is schematic · horizon tidal scale depends on mass'],
  [377,385,'theory','THEORY AT ITS LIMIT','Abstract model · the deepest interior is unknown'],
  [415,423,'future','AN IMAGINED COSMIC FUTURE','Galaxies and stars · not a prediction'],
  [486,494,'info','HAWKING RADIATION','Symbolic packets · not a spectrum or particle simulation'],
  [556,563,'observation','OBSERVATION & THEORY','Stylized telescope and simulated shadow · not a photograph']
 ];
 function find(t){return shots.find(s=>t>=s[0]&&t<s[1]);}
 function render(t){let shot=find(t);if(!shot)return null;for(const g of Object.values(groups))g.visible=false;const g=groups[shot[2]];g.visible=true;const u=(t-shot[0])/(shot[1]-shot[0]);
  cam.position.set(0,1,12);cam.lookAt(0,0,0);cam.fov=42;
  if(shot[2]==='cockpit'){cam.position.set(.25*Math.sin(u*1.8),1.3,5.2-u*.5);cam.lookAt(0,-.25,-2);cam.fov=55;}
  if(shot[2]==='lens'){cam.position.set(2.1-u,2,11-u);cam.lookAt(0,0,0);}
  if(shot[2]==='disk'){cam.position.set(8-u*1.5,4.1-u,9-u);cam.lookAt(0,0,0);diskDust.rotation.y=t*.06;}
  if(shot[2]==='horizon'){cam.position.set(0,0,12-u);cam.lookAt(0,0,0);}
  if(shot[2]==='engine'){cam.position.set(4-u,2,9-u);cam.lookAt(0,0,0);}
  if(shot[2]==='station'){cam.position.set(5-u,3,12-u);cam.lookAt(0,0,0);station.rotation.y=u*.35;}
  if(shot[2]==='masses'){cam.position.set(0,0,14-u);cam.lookAt(0,0,0);}
  if(shot[2]==='clocks'){cam.position.set(0,0,14-u*.7);cam.lookAt(0,0,0);hands[0].rotation.z=-t*.28;hands[1].rotation.z=-t*.19;}
  if(shot[2]==='theory'){cam.position.set(4*Math.sin(u*.4),2,12-u);cam.lookAt(0,0,0);theory.rotation.set(u*.35,u*.45,0);}
  if(shot[2]==='future'){cam.position.set(u*.6,.5,13-u);cam.lookAt(0,0,0);}
  if(shot[2]==='info'){cam.position.set(0,0,12-u);cam.lookAt(0,0,0);bits.forEach((b,i)=>{b.rotation.y=t*.5+i;b.scale.setScalar(.75+.25*Math.sin(t*2+i));});}
  if(shot[2]==='observation'){cam.position.set(0,1,14-u);cam.lookAt(0,0,0);}
  cam.updateProjectionMatrix();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,cam);return shot;
 }
 return {render,find,shots};
}
