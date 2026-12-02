import{T,mesh,material}from'./forms.js';
import{landscape}from'./landscape.js';
export function atmosphere(scene,{terrain=true}={}){
 const sky=new T.Mesh(new T.SphereGeometry(2800,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{zenith:{value:new T.Color(0x14558d)},horizon:{value:new T.Color(0xb5dce9)}},vertexShader:'varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',fragmentShader:`varying vec3 world;uniform vec3 zenith,horizon;void main(){float h=normalize(world).y;vec3 c=mix(horizon,zenith,smoothstep(-.16,.6,h));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-10;scene.add(sky);
 scene.add(new T.HemisphereLight(0xe2f4ff,0x4d7180,1.6));const sun=new T.DirectionalLight(0xffe5bc,3.2);sun.position.set(-35,60,-30);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-16;sun.shadow.camera.right=16;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.camera.near=1;sun.shadow.camera.far=160;sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;scene.add(sun);
 const earth=terrain?landscape(scene,{scale:2,y:-360}):null;if(earth)earth.root.position.x=-340;
 const g=new T.SphereGeometry(1,14,10),colors=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ruff=1+.065*Math.sin(x*9+z*6)*Math.sin(y*8);p.setXYZ(i,x*ruff,y*ruff,z*ruff);const c=new T.Color().lerpColors(new T.Color(0x8eafc2),new T.Color(0xfff9ea),Math.max(0,Math.min(1,.55+y*.43)));colors.push(c.r,c.g,c.b);}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const clouds=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),420),dummy=new T.Object3D();for(let i=0;i<70;i++){const a=i*2.399,r=160+(i%10)*48,cx=Math.sin(a)*r,cz=Math.cos(a)*r+30,cy=-87-(i%6)*13;for(let j=0;j<6;j++){dummy.position.set(cx+Math.cos(j*2.3)*(9+j),cy+Math.sin(j*1.7)*4,cz+Math.sin(j*2.3)*10);dummy.scale.set(10+(j%3)*4.5,7+(j%4)*2.6,10+(j%2)*6);dummy.rotation.y=a+j;dummy.updateMatrix();clouds.setMatrixAt(i*6+j,dummy.matrix);}}clouds.name='Seventy sculpted six-lobe cloud banks';scene.add(clouds);
 const cirrus=new T.Group();scene.add(cirrus);const streak=new T.SphereGeometry(1,12,6);for(let i=0;i<18;i++){const o=mesh(cirrus,streak,material(0xd7e7e9),[Math.sin(i*2.4)*370,70+(i%3)*12,180+Math.cos(i*2.4)*350],[30+(i%5)*10,.9+(i%3)*.4,3.5]);o.rotation.y=i*.41;}
 scene.fog=new T.Fog(0xb7d6e4,180,1350);
 return{sky,sun,earth,clouds,cirrus,update(t){clouds.position.z=t*1.45;cirrus.position.x=Math.sin(t*.015)*14;}};
}
