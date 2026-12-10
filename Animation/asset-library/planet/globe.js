import * as THREE from '../../engine/vendor/three.module.js';
/** Build a caller-textured globe with optional cloud shell and Fresnel atmosphere. No map assets are bundled. */
export function createGlobe(parent,{radius=1,surfaceMap=null,reliefMap=null,cloudMap=null,reliefScale=.007,cloudRadius=1.006,atmosphereRadius=1.045,cloudOpacity=.48,atmosphereColor=0x3d91ff}={}){
 if(!(radius>0))throw new Error('Globe radius must be positive');
 const root=new THREE.Group();root.name='Reusable textured globe';parent.add(root);
 const globe=new THREE.Mesh(new THREE.SphereGeometry(radius,128,96),new THREE.MeshStandardMaterial({map:surfaceMap,bumpMap:reliefMap,bumpScale:reliefScale,roughness:.88,metalness:.025,color:surfaceMap?0xffffff:0x4b83a0}));root.add(globe);
 let clouds=null,atmosphere=null;
 if(cloudMap){clouds=new THREE.Mesh(new THREE.SphereGeometry(radius*cloudRadius,96,64),new THREE.MeshLambertMaterial({map:cloudMap,transparent:true,opacity:cloudOpacity,depthWrite:false}));root.add(clouds);}
 if(atmosphereRadius>cloudRadius){atmosphere=new THREE.Mesh(new THREE.SphereGeometry(radius*atmosphereRadius,64,48),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{glow:{value:new THREE.Color(atmosphereColor)}},vertexShader:'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 glow;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(glow,f*.48);}'}));root.add(atmosphere);}
 return{root,globe,clouds,atmosphere,update(time=0){if(clouds)clouds.rotation.y=time*.0018;},dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});}};
}
/** Three.js sphere UV convention: longitude 0 points +X; east proceeds toward -Z. */
export function latLonToXYZ(latitude,longitude,radius=1){const a=latitude*Math.PI/180,b=longitude*Math.PI/180;return [radius*Math.cos(a)*Math.cos(b),radius*Math.sin(a),-radius*Math.cos(a)*Math.sin(b)];}
export function xyzToLatLon(x,y,z){const r=Math.hypot(x,y,z);if(!r)throw new Error('Origin has no geographic coordinates');return{lat:Math.asin(Math.max(-1,Math.min(1,y/r)))*180/Math.PI,lon:Math.atan2(-z,x)*180/Math.PI};}
