import * as THREE from '../../engine/vendor/three.module.js';
/** Animated shallow harbor surface adapted from the Carrington harbor-water shader. */
export function createHarborSurface(parent,{width=100,depth=25,y=0,color=0x092a36,foamColor=0x27664e,opacity=.72}={}){
 if(!(width>0&&depth>0&&opacity>=0&&opacity<=1))throw new Error('Invalid harbor surface dimensions');
 const uniforms={time:{value:0},baseColor:{value:new THREE.Color(color)},foamColor:{value:new THREE.Color(foamColor)},opacity:{value:opacity}};
 const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
 vertexShader:'varying vec2 p;varying float eyeDistance;void main(){p=position.xy;vec4 v=modelViewMatrix*vec4(position,1.);eyeDistance=length(v.xyz);gl_Position=projectionMatrix*v;}',
 fragmentShader:`uniform float time;uniform vec3 baseColor;uniform vec3 foamColor;uniform float opacity;varying vec2 p;varying float eyeDistance;
 void main(){float wave=sin(p.x*.19+p.y*.28+time*.7)*.5+sin(p.x*.43-p.y*.14-time*.9)*.24+sin(p.x*.91+p.y*.44+time*1.2)*.1;
 float ribbon=pow(max(0.,sin(p.x*.027+sin(p.y*.018+time*.04)*.6)),12.);
 float green=exp(-pow((p.y-3.)*.055,2.))*ribbon;
 vec3 c=baseColor+vec3(.08,.16,.16)*wave+foamColor*green*(.25+.25*sin(p.y*8.+wave));
 float edge=smoothstep(0.,.9,1.-abs(p.x)/(max(1.,p.x+100.)))*smoothstep(0.,1.,1.-abs(p.y)/(max(1.,p.y+30.)));
 float alpha=opacity*(.75+.25*edge)*(1.-smoothstep(90.,250.,eyeDistance));gl_FragColor=vec4(c,alpha);}`
 });
 const geometry=new THREE.PlaneGeometry(width,depth,1,1);const mesh=new THREE.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.name='Reusable harbor ripples';parent.add(mesh);
 return {mesh,uniforms,update(time){if(!Number.isFinite(time))throw new Error('Time must be finite');uniforms.time.value=time;},dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();}};
}
/** Mooring hardware complementing a quay: bollards, rope coils, fenders and ladders. */
export function createQuayFittings(parent,{length=32,berths=4,spacing=null,deckY=0,edgeZ=0,metalColor=0x465b5b,ropeColor=0x8d8161}={}){
 if(!(length>0&&Number.isInteger(berths)&&berths>0))throw new Error('Invalid quay dimensions');
 const step=spacing??length/Math.max(1,berths),root=new THREE.Group();parent.add(root);
 const metal=new THREE.MeshStandardMaterial({color:metalColor,roughness:.6,metalness:.35}),rope=new THREE.MeshStandardMaterial({color:ropeColor,roughness:1}),rubber=new THREE.MeshStandardMaterial({color:0x292f30,roughness:.95});
 for(let i=0;i<berths;i++){const x=(i-(berths-1)/2)*step;
 const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,.5,12),metal);post.position.set(x,deckY+.25,edgeZ);root.add(post);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.08,12),metal);cap.position.set(x,deckY+.54,edgeZ);root.add(cap);
 for(let j=0;j<3;j++){const coil=new THREE.Mesh(new THREE.TorusGeometry(.22+j*.06,.018,5,28),rope);coil.rotation.x=-Math.PI/2;coil.position.set(x+.65,deckY+.09,edgeZ+.48);root.add(coil);}
 const fender=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.9,10),rubber);fender.position.set(x+step*.42,deckY-.1,edgeZ-.18);fender.rotation.z=Math.PI/2;root.add(fender);
 }
 for(const x of[-length*.38,length*.38]){for(let y=deckY-1.2;y<=deckY+.2;y+=.32){const rung=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.1,8),metal);rung.rotation.z=Math.PI/2;rung.position.set(x,y,edgeZ+.18);root.add(rung);}for(const dx of[-.5,.5]){const rail=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.6,8),metal);rail.position.set(x+dx,deckY-.35,edgeZ+.18);root.add(rail);}}
 return {root,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());metal.dispose();rope.dispose();rubber.dispose();}};
}
