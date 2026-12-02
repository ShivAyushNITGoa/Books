import * as T from '../../../engine/vendor/three.module.js';
export function atmosphere(scene){
 const sky=new T.Mesh(new T.SphereGeometry(2800,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{zenith:{value:new T.Color(0x105481)},horizon:{value:new T.Color(0xc0dfeb)}},vertexShader:'varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',fragmentShader:'varying vec3 world;uniform vec3 zenith,horizon;void main(){float h=normalize(world).y;vec3 c=mix(horizon,zenith,smoothstep(-.18,.65,h));gl_FragColor=vec4(c,1.);#include <colorspace_fragment>\n}'}));
 // Keep the preprocessing directive at the beginning of a line.
 sky.material.fragmentShader=sky.material.fragmentShader.replace(';#include',';\n#include');sky.renderOrder=-10;scene.add(sky);
 scene.add(new T.HemisphereLight(0xe6f4ff,0x577b8e,2.2));const sun=new T.DirectionalLight(0xffe4b7,3.4);sun.position.set(-35,60,-30);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(3800,3800),new T.MeshStandardMaterial({color:0x789496,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-230;scene.add(ground);
 const geometry=new T.PlaneGeometry(2600,2600,45,45),p=geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,9*Math.sin(x*.012)*Math.cos(y*.008)+4*Math.sin(y*.029));}geometry.computeVertexNormals();const landscape=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x608f91,roughness:1}));landscape.rotation.x=-Math.PI/2;landscape.position.y=-225;scene.add(landscape);
 // Distant cirrus and cumulus provide layered parallax, far from the lens.
 const g=new T.SphereGeometry(1,12,8),cloudMat=new T.MeshStandardMaterial({color:0xe8f3f0,roughness:1}),clouds=new T.InstancedMesh(g,cloudMat,100);const dummy=new T.Object3D();for(let i=0;i<100;i++){const a=i*2.399,r=210+(i%9)*50;dummy.position.set(Math.sin(a)*r,-85-(i%6)*9,Math.cos(a)*r+90);dummy.scale.set(16+(i%4)*7,6+(i%3)*2.8,9+(i%5)*4);dummy.rotation.y=a;dummy.updateMatrix();clouds.setMatrixAt(i,dummy.matrix);}scene.add(clouds);
 ground.visible=false;landscape.visible=false;scene.fog=new T.Fog(0xb7d6e4,170,950);
 return{sky,sun,ground,landscape,clouds};
}
