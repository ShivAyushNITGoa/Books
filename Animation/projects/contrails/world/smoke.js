import{T}from'./forms.js';
// A single soft participating medium: avoids hard opaque 'stacked ball' smoke.
export function smokePlume(parent){
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{opaqueDepth:{value:null},volumeResolution:{value:new T.Vector2(1,1)},clipToLocal:{value:new T.Matrix4()},useOpaqueDepth:{value:0},eye:{value:new T.Vector3()},clock:{value:0}},vertexShader:'varying vec3 point;void main(){point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 precision highp float;uniform sampler2D opaqueDepth;uniform vec2 volumeResolution;uniform mat4 clipToLocal;uniform float useOpaqueDepth;varying vec3 point;uniform vec3 eye;uniform float clock;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 ray=normalize(point-eye),safe=sign(ray)*max(abs(ray),vec3(.00001)),bounds=vec3(3.,3.3,3.);vec3 a=(-bounds-eye)/safe,b=(bounds-eye)/safe,mn=min(a,b),mx=max(a,b);float enter=max(0.,max(mn.x,max(mn.y,mn.z))),leave=min(mx.x,min(mx.y,mx.z));if(useOpaqueDepth>.5){vec2 uv=gl_FragCoord.xy/volumeResolution;float depth=texture2D(opaqueDepth,uv).x;vec4 hit=clipToLocal*vec4(uv*2.-1.,depth*2.-1.,1.);leave=min(leave,length(hit.xyz/hit.w-eye));}if(leave<=enter)discard;float stepSize=(leave-enter)/48.,alpha=0.;vec3 rgb=vec3(0);
 for(int i=0;i<48;i++){vec3 p=eye+ray*(enter+(float(i)+.5)*stepSize);float u=clamp((p.y+2.8)/5.6,0.,1.);vec3 flow=p+vec3(0.,-clock*.32,0.);float n=noise(flow*1.9)*.6+noise(flow*3.8)*.28+noise(flow*7.6)*.12;vec2 curl=vec2(sin(p.y*1.7-clock*.25),cos(p.y*1.3+clock*.2))*(.12+u*.24);float radius=.25+u*1.05+.12*sin(p.y*4.);float r=length((p.xz-curl)/radius);if(r>=1.55||p.y<=-3.||p.y>=3.1)continue;float density=max(0.,1.-r*.78+(n-.5)*1.2)*smoothstep(-3.,-2.5,p.y)*(1.-smoothstep(1.8,3.1,p.y));density*=1.-smoothstep(.9,1.55,r);float absorb=1.-exp(-density*stepSize*2.);float light=clamp(.45+p.x*.13+p.y*.045+(n-.5)*.25,0.,1.);vec3 color=mix(vec3(.13,.18,.21),vec3(.68,.72,.73),light);rgb+=(1.-alpha)*absorb*color;alpha+=(1.-alpha)*absorb;if(alpha>.985)break;}
 if(alpha<.005)discard;gl_FragColor=vec4(rgb/max(alpha,.001),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const root=new T.Mesh(new T.BoxGeometry(6,6.6,6),material);root.userData.participatingMedium=true;root.frustumCulled=false;root.renderOrder=2;parent.add(root);const inverse=new T.Matrix4();return{root,material,update(camera,t){root.updateWorldMatrix(true,false);material.uniforms.eye.value.copy(camera.position).applyMatrix4(inverse.copy(root.matrixWorld).invert());material.uniforms.clock.value=t;}};
}
