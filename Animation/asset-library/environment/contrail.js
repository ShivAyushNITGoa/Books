import * as T from '../../engine/vendor/three.module.js';
// One bounded participating medium, not hundreds of competing alpha sprites.
// Two exhaust streams form behind engines, broaden with age, then merge.
export function createContrail(parent,{length=100,spread=1,strength=1,wind=0,persistence=1,extent=1,flatness=.68,whiteness=.2,engineOffset=3.25}={}){
 const bounds=new T.Vector3(26,12,length/2),material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms:{opaqueDepth:{value:null},volumeResolution:{value:new T.Vector2(1,1)},clipToLocal:{value:new T.Matrix4()},useOpaqueDepth:{value:0},eye:{value:new T.Vector3()},bounds:{value:bounds},trailLength:{value:length},spread:{value:spread},strength:{value:strength},clock:{value:0},persistence:{value:persistence},extent:{value:extent},wind:{value:wind},flatness:{value:flatness},whiteness:{value:whiteness},engineOffset:{value:engineOffset}},vertexShader:'varying vec3 localPoint;void main(){localPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 precision highp float;uniform sampler2D opaqueDepth;uniform vec2 volumeResolution;uniform mat4 clipToLocal;uniform float useOpaqueDepth;varying vec3 localPoint;uniform vec3 eye,bounds;uniform float trailLength,spread,strength,clock,persistence,extent,wind,flatness,whiteness,engineOffset;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 ray=normalize(localPoint-eye),safe=sign(ray)*max(abs(ray),vec3(.00001));vec3 ta=(-bounds-eye)/safe,tb=(bounds-eye)/safe;vec3 mn=min(ta,tb),mx=max(ta,tb);float enter=max(0.,max(mn.x,max(mn.y,mn.z))),leave=min(mx.x,min(mx.y,mx.z));if(useOpaqueDepth>.5){vec2 uv=gl_FragCoord.xy/volumeResolution;float depth=texture2D(opaqueDepth,uv).x;vec4 hit=clipToLocal*vec4(uv*2.-1.,depth*2.-1.,1.);leave=min(leave,length(hit.xyz/hit.w-eye));}if(leave<=enter)discard;
 float stepSize=(leave-enter)/44.;vec3 rgb=vec3(0);float alpha=0.;
 for(int i=0;i<44;i++){float dist=enter+(float(i)+.5)*stepSize;vec3 p=eye+ray*dist;float z=p.z+trailLength*.5;float age=z/trailLength;
 float width=(.22+z*.023)*spread;float drift=sin(z*.06+clock*.15)*age*(.7+wind)+age*age*wind*2.0;float dx=min(abs(p.x-engineOffset-drift),abs(p.x+engineOffset-drift));float r=length(vec2(dx/width,(p.y-sin(z*.08)*age*wind*.18)/(width*flatness)));
 if(r>=1.25||z<=0.||z>=trailLength*extent||age>=max(persistence,.015)||z>=trailLength)continue;
 float n=noise(p*vec3(.9,1.2,.7)+vec3(0,0,-clock*.26));float detail=noise(p*2.8+vec3(0,clock*.1,0));
 float density=max(0.,1.-r*.65)*(1.-smoothstep(.15,1.25,r))*(.65+n*.6+detail*.13);
 density*=(1.-smoothstep(trailLength*extent-3.,trailLength*extent,z))*smoothstep(0.,3.,z)*(1.-smoothstep(trailLength*.76,trailLength,z))*(1.-smoothstep(.05,1.,age/max(persistence,.015)));
 float absorb=1.-exp(-density*stepSize*strength*1.05);vec3 color=mix(vec3(.52,.70,.79),vec3(1.,.98,.90),clamp(.6+p.y/width*.13+n*.28,0.,1.));color=mix(color,vec3(1.,.995,.98),whiteness);rgb+=(1.-alpha)*absorb*color;alpha+=(1.-alpha)*absorb;if(alpha>.985)break;}
 if(alpha<.004)discard;gl_FragColor=vec4(rgb/max(alpha,.001),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const root=new T.Mesh(new T.BoxGeometry(52,24,length),material);root.position.set(0,-.92,2.8+length/2);root.name='Volumetric ice-crystal contrail';root.renderOrder=2;root.userData.participatingMedium=true;root.frustumCulled=false;parent.add(root);
 const inverse=new T.Matrix4();return{root,material,update(camera,t){root.updateWorldMatrix(true,false);material.uniforms.eye.value.copy(camera.position).applyMatrix4(inverse.copy(root.matrixWorld).invert());material.uniforms.clock.value=t;},dispose(){root.removeFromParent();root.geometry.dispose();material.dispose();}};
}
