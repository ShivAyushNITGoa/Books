/* Characters, props and story-specific blocking across the connected world. */
import * as THREE from '/vendor/three.module.js';
import {LOCATIONS} from './cinematography.js';
import {createFigure,poseFigure,createPhone} from './rig3d.js';
import {actingFor} from './acting3d.js';
import {walkAt} from './walking3d.js';
function cube(g,x,y,z,w,h,d,col){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:col,roughness:.9}));m.position.set(x,y,z);g.add(m);return m}
function noteMark(parent){
 // The coral exclamation is a recurring story token: the same problem
 // returns in the final plan, rather than disappearing into unrelated props.
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 x.strokeStyle='#342d2a';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(64,25);x.lineTo(64,73);x.moveTo(64,93);x.lineTo(64,96);x.stroke();
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.095,.095),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.045,-.18);parent.add(m);
}

// Three-dimensional desk notes serve as cutaways and as a recurring visual
// motif. They remain on the desk; changing layouts are editorial metaphors, not
// an assertion that an invisible hand physically rearranged them.
function deskNotes(place){
 const g=new THREE.Group(),where={office:[0,1.235,-.73],meeting:[0,1.235,-.38],studio:[1.45,1.235,-.55]}[place];
 if(!where)return null;g.position.set(...where);g.userData.storyProp='desk notes';
 const cards=[];for(let i=0;i<3;i++){
  const card=new THREE.Group();g.add(card);cube(card,0,.012,0,.43,.024,.59,0x292629);cube(card,0,.028,0,.40,.012,.56,0xf4e9d5);
  cube(card,0,.037,-.18,.30,.008,.105,[0xd88b70,0x7fa7aa,0xd3b36e][i]);
  if(i===0)noteMark(card);
  for(let j=0;j<3;j++)cube(card,-.015,.037,-.065+j*.105,.26-j*.03,.008,.018,0x8f8578);
  cards.push(card);
 }
 // A separate process diagram gives the solution/decision beats an actual
 // object to photograph, rather than reusing the same papers for every idea.
 const diagram=new THREE.Group();g.add(diagram);cube(diagram,0,.012,0,1.42,.024,.76,0x292629);cube(diagram,0,.029,0,1.38,.012,.72,0xf4e9d5);
 cube(diagram,0,.038,-.16,1.13,.008,.025,0x94877a);
 const cells=[];for(let i=0;i<3;i++){
  const tile=cube(diagram,(i-1)*.43,.05,-.16,.22,.025,.20,[0xd88b70,0xd3b36e,0x82aa8c][i]);cells.push(tile);
  // Readable icons on actual horizontal 3D tiles: problem, pause, direction.
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.strokeStyle='#342d2a';ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();if(i===0){ctx.moveTo(64,28);ctx.lineTo(64,72);ctx.moveTo(64,91);ctx.lineTo(64,94)}
  else if(i===1){ctx.moveTo(46,36);ctx.lineTo(46,90);ctx.moveTo(82,36);ctx.lineTo(82,90)}
  else{ctx.moveTo(33,65);ctx.lineTo(54,85);ctx.lineTo(96,41)}ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const icon=new THREE.Mesh(new THREE.PlaneGeometry(.18,.17),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  icon.rotation.x=-Math.PI/2;icon.position.set(0,.014,0);tile.add(icon);
 }
 for(let i=0;i<3;i++)cube(diagram,(i-1)*.43,.04,.13,.25,.008,.018,0x968c7c);
 const marker=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.028,20),new THREE.MeshBasicMaterial({color:0x557d69}));marker.position.set(-.43,.062,.04);diagram.add(marker);
 g.userData.cards=cards;g.userData.diagram=diagram;g.userData.cells=cells;g.userData.marker=marker;return g;
}
export function createStaging(scene){
 const stage={};
 for(const [name,[x,z]] of Object.entries(LOCATIONS)){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  const A=createFigure('A'),B=createFigure('B'),C=createFigure('C');group.add(A,B,C);
  // No speech panels: narration belongs to the soundtrack, not the cast.
  const bubbles=[],plan=new THREE.Group(),spark=new THREE.Group();plan.visible=false;spark.visible=false;group.add(plan,spark);
  const notes=deskNotes(name);if(notes)group.add(notes);
  const homePhone=name==='home'?createPhone():null;if(homePhone){homePhone.rotation.x=-Math.PI/2;homePhone.position.set(-.25,.765,-2.35);homePhone.visible=false;group.add(homePhone)}
  for(const fig of [A,B,C]){
   let shadow=new THREE.Mesh(new THREE.CircleGeometry(.48,20),new THREE.MeshBasicMaterial({color:0x241d20,transparent:true,opacity:.16,depthWrite:false}));
   shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,1.5,1);shadow.position.y=.014;fig.add(shadow);
  }
  stage[name]={group,A,B,C,bubbles,plan,spark,notes,homePhone};
 }
 return stage;
}
export function updateStaging(stage,shot,t,viewAngle=0){
 for(const item of Object.values(stage))item.group.visible=false;
 const s=stage[shot.place];s.group.visible=true;
 const duration=shot.beatEnd-shot.beatStart,p=Math.max(0,Math.min(1,(t-shot.beatStart)/duration));
 const a=shot.action,story=shot.story,seated=story.sit;
 // B is the continuing protagonist, A/C are contextual coworkers. A detail
 // insert deliberately excludes people when the camera is filming an object.
 const cutaway=['papers','board','environment','clock','homeDetail','homePhone','sky'].includes(shot.insert);
 if(s.homePhone){s.homePhone.visible=shot.insert==='homePhone';s.homePhone.userData.messages.forEach((m,i)=>{m.visible=i===0&&p>.77})}
 s.B.visible=!cutaway;s.A.visible=!shot.angle&&story.cast!=='hero';s.C.visible=!shot.angle&&story.cast==='meeting';
 const gait=walkAt(shot,p);
 const seatedZ=shot.place==='home'?-2.1:-1.95;
 s.A.position.set(-1.75,0,seated?seatedZ:.15);
 s.B.position.set(seated?1.75:(gait?.distance??0),0,seated?seatedZ:.15);
 s.C.position.set(0,0,-2.75);s.C.scale.setScalar(1);
 for(const [who,figure] of [['A',s.A],['B',s.B],['C',s.C]]){
  figure.rotation.y=who==='B'&&gait?gait.facing:0;const performance=actingFor(shot,who,p,t);
  if(who==='B'&&gait)performance.gait=gait;
  // Turn their gaze toward the shared work without twisting bodies into chairs.
  if(story.cast!=='hero')performance.turn+=who==='A'?.14:who==='B'?-.14:0;
  poseFigure(figure,{time:t,sit:who==='C'?story.cast==='meeting':seated,viewAngle,performance});
 }
 for(const item of s.bubbles)item.visible=false;s.plan.visible=false;s.spark.visible=false;
 if(s.notes){
  s.notes.visible=true;const messy=story.visual==='clutter',question=story.visual==='question';
  const diagram=story.visual==='plan'||story.visual==='question';s.notes.userData.diagram.visible=diagram;
  s.notes.userData.marker.position.x=-.43+.86*(p*p*(3-2*p));
  s.notes.userData.cells.forEach((cell,i)=>{cell.scale.y=story.visual==='question'&&i===2&&p>.55?1.8:1});
  s.notes.userData.cards.forEach((card,i)=>{card.visible=!diagram;
   const ease=p*p*(3-2*p),spread=messy?.38:question?.40:.46;
   card.position.set((i-1)*spread,messy?i*.002:0,messy?([.08,-.08,.1][i]):question?(i===1?.07:0):0);
   card.rotation.y=messy?([-.34,.27,-.23][i]+.035*Math.sin(p*4+i)):question?([-.12,0,.12][i]):(1-ease)*[.12,-.10,.07][i];
  });
 }
}
