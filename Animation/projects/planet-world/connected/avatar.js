import * as T from '../../../engine/vendor/three.module.js';
import {validateAvatar} from './avatar-config.js';
const sphere=new T.SphereGeometry(1,20,14),boxGeo=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12);
export function createExplorer(style,{label=false}={}){
 style=validateAvatar(style);const root=new T.Group(),materials=[];
 const material=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.82,...extra});materials.push(m);return m;};
 const skin=material(style.skin),hair=material(style.hair),shirt=material(style.shirt),pants=material(style.pants),trim=material('#c8c9af'),boot=material('#343a36'),pack=material('#8d6e51'),eye=material('#242926'),white=material('#f5edda');
 const part=(parent,geo,mat,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;};
 const orb=(parent,mat,x,y,z,sx,sy,sz)=>part(parent,sphere,mat,x,y,z,sx,sy,sz);
 const block=(parent,mat,x,y,z,sx,sy,sz)=>part(parent,boxGeo,mat,x,y,z,sx,sy,sz);
 // +Z is the character's forward direction. Individual limb pivots support gait.
 const torso=new T.Group();torso.position.y=.89;root.add(torso);orb(torso,shirt,0,.28,0,.34,.43,.22);block(torso,trim,0,.18,.21,.065,.42,.025);orb(torso,skin,0,.66,0,.11,.12,.11);
 const head=new T.Group();head.position.y=1.64;root.add(head);orb(head,skin,0,0,0,.265,.29,.255);
 for(const side of [-1,1]){orb(head,skin,side*.27,-.01,0,.06,.1,.07);orb(head,white,side*.09,.015,.231,.055,.065,.025);orb(head,eye,side*.09,.01,.253,.023,.031,.01);block(head,hair,side*.09,.105,.225,.1,.022,.02);}
 orb(head,skin,0,-.075,.25,.045,.04,.045);block(head,eye,0,-.145,.235,.075,.012,.012);
 if(style.hairStyle!=='bald'){orb(head,hair,0,.19,-.035,.27,.15,.23);for(const [x,y,z] of [[-.18,.18,.13],[0,.23,.15],[.17,.19,.12],[-.21,.10,-.12],[.2,.12,-.12]])orb(head,hair,x,y,z,.11,.1,.1);if(style.hairStyle==='wavy')for(const x of [-.17,0,.17])orb(head,hair,x,.3,0,.12,.13,.15);if(style.hairStyle==='long')for(const x of [-.2,.2])orb(head,hair,x,-.12,-.13,.12,.31,.12);}
 if(style.hat==='cap'){orb(head,shirt,0,.285,-.02,.28,.105,.25);block(head,shirt,0,.22,.24,.35,.035,.22);block(head,trim,0,.29,.22,.12,.035,.018);}
 if(style.hat==='beanie'){orb(head,shirt,0,.26,-.03,.285,.17,.25);orb(head,trim,0,.41,-.03,.05,.05,.05);block(head,trim,0,.2,.21,.42,.045,.04);}
 const arms=[],legs=[];for(const side of [-1,1]){const arm=new T.Group();arm.position.set(side*.32,1.28,0);root.add(arm);orb(arm,shirt,side*.035,-.1,0,.12,.18,.13);part(arm,cylinder,skin,side*.05,-.32,.01,.075,.32,.075);orb(arm,skin,side*.05,-.49,.015,.085,.09,.08);arms.push(arm);const leg=new T.Group();leg.position.set(side*.16,.67,0);root.add(leg);part(leg,cylinder,pants,0,-.27,0,.115,.54,.115);orb(leg,boot,0,-.57,.07,.13,.10,.19);block(leg,trim,0,-.64,.09,.24,.035,.3);legs.push(leg);}
 if(style.backpack){orb(torso,pack,0,.23,-.26,.26,.32,.13);block(torso,trim,0,.23,-.385,.3,.08,.025);for(const side of [-1,1])block(torso,pack,side*.22,.28,.18,.055,.48,.035);}
 let labelSprite=null,labelTexture=null,labelMaterial=null;if(label){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#142d26e8';ctx.fillRect(0,15,512,100);ctx.fillStyle='#f0f4df';ctx.font='bold 46px sans-serif';ctx.textAlign='center';ctx.fillText(style.name,256,78,475);labelTexture=new T.CanvasTexture(canvas);labelTexture.colorSpace=T.SRGBColorSpace;labelMaterial=new T.SpriteMaterial({map:labelTexture,transparent:true,depthWrite:false});labelSprite=new T.Sprite(labelMaterial);labelSprite.position.set(0,2.22,0);labelSprite.scale.set(2.8,.7,1);root.add(labelSprite);}
 return {root,style,setLabelDistance(distance){if(labelSprite){labelSprite.visible=distance>=2&&distance<120;const w=Math.min(2.8,Math.max(.55,distance*.2));labelSprite.scale.set(w,w*.25,1);}},animate(time,speed,action='none'){const gait=Math.min(1,Math.max(0,speed)/2.5),step=Math.sin(time*7)*gait;legs[0].rotation.x=step*.65;legs[1].rotation.x=-step*.65;arms[0].rotation.x=-step*.55;arms[1].rotation.x=step*.55;arms[1].rotation.z=action==='wave'?-2.35+Math.sin(time*9)*.35:0;torso.position.y=.89+Math.abs(step)*.035;},dispose(){root.removeFromParent();for(const m of materials)m.dispose();labelTexture?.dispose();labelMaterial?.dispose();}};
}
