import{T,mat,mesh,ball,rod,batch}from'./geometry.js';
export function oceanWorld(){
 const scene=new T.Scene();scene.background=new T.Color(0x94c5da);scene.fog=new T.FogExp2(0xa4cddc,.00048);scene.add(new T.HemisphereLight(0xe9f7ff,0x344e60,2.6));const sun=new T.DirectionalLight(0xffe1ad,3.2);sun.position.set(100,180,90);scene.add(sun);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=normalize(v).y;vec3 col=mix(vec3(.23,.53,.71),vec3(.015,.12,.30),smoothstep(-.08,.48,h));gl_FragColor=vec4(col,1.); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}'.replace('; #include',';\n#include')});
 mesh(scene,new T.SphereGeometry(2200,32,20),skyMat);
 const waterMat=new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`uniform float time;varying vec3 w;void main(){vec3 p=position;p.z+=.21*sin(p.x*.09+time*1.3)+.13*sin(p.y*.17+time*.8);vec4 world=modelMatrix*vec4(p,1.);w=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,fragmentShader:`varying vec3 w;uniform float time;void main(){float a=sin(w.x*.16+w.z*.095-time*1.3);float b=sin(w.x*.041-w.z*.21+time*.9);float s=pow(max(0.,sin(w.x*.087+w.z*.12+time*.7)),14.);vec3 c=mix(vec3(.025,.18,.24),vec3(.075,.34,.40),.45+.10*a+.08*b+.035*sin(w.x*.31+w.z*.27+time));c+=vec3(.14,.21,.20)*s*.12;
 // Analytic small-wave normals: view-dependent glints, not random flicker.
 vec3 normal=normalize(vec3(-.018*cos(w.x*.09+time*1.3),1.,-.022*cos(w.z*.17+time*.8)));
 vec3 viewDir=normalize(cameraPosition-w),halfDir=normalize(viewDir+normalize(vec3(.48,.84,.25)));
 float fresnel=pow(1.-max(dot(normal,viewDir),0.),4.);
 float glint=pow(max(dot(normal,halfDir),0.),110.);
 c=mix(c,vec3(.24,.47,.56),fresnel*.20)+vec3(.65,.68,.56)*glint*.22;float f=1.-exp(-length(w.xz)*.00045);c=mix(c,vec3(.42,.65,.72),f);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 const water=mesh(scene,new T.PlaneGeometry(5500,5500,80,80),waterMat);water.rotation.x=-Math.PI/2;
 const cloud=new T.Group();scene.add(cloud);const cm=mat(0xe7eff0,.98,0);
 for(let i=0;i<9;i++){const x=-1100+i*280,z=-650-(i%4)*155,y=190+(i%3)*40;for(let j=0;j<4;j++)ball(cloud,cm,[x+j*22,y+(j%3)*8,z],[30+(j%2)*7,16+(j%3)*4,25]);}batch(cloud);
 const wake=new T.Group();scene.add(wake);const foam=new T.LineBasicMaterial({color:0xa7d4d5,transparent:true,opacity:.5});
 for(let side of[-1,1])for(let i=0;i<9;i++){const pts=[];for(let j=0;j<30;j++){const x=-130-j*17,z=side*(10+j*.95+i*2.4);pts.push(new T.Vector3(x,.32+Math.sin(j)*.03,z));}wake.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),foam));}
 // Attached bow shoulder foam and curved stern trails ground the ship in water.
 for(const side of[-1,1])for(let k=0;k<3;k++){
  const pts=[];for(let j=0;j<=32;j++){const u=j/32;pts.push(new T.Vector3(133-u*96,.38+k*.035,side*(2+19*Math.sin(u*Math.PI*.53)+k*.75)));}
  wake.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),foam));
 }
 return{scene,water,waterMat,wake,update(t,heading=0){waterMat.uniforms.time.value=t;wake.rotation.y=heading;foam.opacity=.42+.04*Math.sin(t);}};
}
