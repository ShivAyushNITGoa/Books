import * as T from '../../engine/vendor/three.module.js';

/** Soft ray-marched participating medium. The host owns optional opaque depth. */
export function createVolumetricPlume(parent,{position=[0,0,0],bounds=[3,3.3,3],density=1,flowSpeed=.32,detailScale=1.9,baseColor=0x212e36,litColor=0xb0b8bb,steps=48}={}) {
  if(!Array.isArray(bounds)||bounds.length!==3||!bounds.every(v=>Number.isFinite(v)&&v>0)||!(density>0&&Number.isInteger(steps)&&steps>=8&&steps<=128)) throw Error('Invalid plume dimensions or sampling');
  const uniforms={
    opaqueDepth:{value:null},volumeResolution:{value:new T.Vector2(1,1)},clipToLocal:{value:new T.Matrix4()},useOpaqueDepth:{value:0},
    eye:{value:new T.Vector3()},clock:{value:0},bounds:{value:new T.Vector3(...bounds)},density:{value:density},
    flowSpeed:{value:flowSpeed},detailScale:{value:detailScale},baseColor:{value:new T.Color(baseColor)},litColor:{value:new T.Color(litColor)},steps:{value:Math.floor(steps)}
  };
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,uniforms,
    vertexShader:'varying vec3 point;void main(){point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
      precision highp float;
      uniform sampler2D opaqueDepth; uniform vec2 volumeResolution; uniform mat4 clipToLocal; uniform float useOpaqueDepth;
      uniform vec3 eye; uniform float clock; uniform vec3 bounds; uniform float density; uniform float flowSpeed; uniform float detailScale;
      uniform vec3 baseColor; uniform vec3 litColor; uniform int steps; varying vec3 point;
      float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){
        vec3 ray=normalize(point-eye),safe=sign(ray)*max(abs(ray),vec3(.00001));
        vec3 a=(-bounds-eye)/safe,b=(bounds-eye)/safe,mn=min(a,b),mx=max(a,b);
        float enter=max(0.,max(mn.x,max(mn.y,mn.z))),leave=min(mx.x,min(mx.y,mx.z));
        if(useOpaqueDepth>.5){vec2 uv=gl_FragCoord.xy/volumeResolution;float depth=texture2D(opaqueDepth,uv).x;vec4 hit=clipToLocal*vec4(uv*2.-1.,depth*2.-1.,1.);leave=min(leave,length(hit.xyz/hit.w-eye));}
        if(leave<=enter)discard;
        float stepSize=(leave-enter)/float(steps),alpha=0.;vec3 rgb=vec3(0.);
        for(int i=0;i<128;i++){if(i>=steps)break;vec3 p=eye+ray*(enter+(float(i)+.5)*stepSize);
          float u=clamp((p.y/bounds.y+1.)*.5,0.,1.);vec3 flow=p+vec3(0.,-clock*flowSpeed,0.);
          float n=noise(flow*detailScale)*.6+noise(flow*detailScale*2.)*.28+noise(flow*detailScale*4.)*.12;
          vec2 curl=vec2(sin(p.y*1.7-clock*.25),cos(p.y*1.3+clock*.2))*(.12+u*.24);
          float radius=.25+u*1.05+.12*sin(p.y*4.);float r=length((p.xz-curl)/radius);
          if(r>=1.55||p.y<=-bounds.y||p.y>=bounds.y)continue;
          float d=max(0.,1.-r*.78+(n-.5)*1.2)*smoothstep(-bounds.y,-bounds.y*.83,p.y)*(1.-smoothstep(bounds.y*.55,bounds.y,p.y));
          d*=1.-smoothstep(.9,1.55,r);float absorb=1.-exp(-d*stepSize*2.*density);
          float light=clamp(.45+p.x*.13+p.y*.045+(n-.5)*.25,0.,1.);
          vec3 color=mix(baseColor,litColor,light);rgb+=(1.-alpha)*absorb*color;alpha+=(1.-alpha)*absorb;if(alpha>.985)break;
        }
        if(alpha<.005)discard;gl_FragColor=vec4(rgb/max(alpha,.001),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const geometry=new T.BoxGeometry(bounds[0]*2,bounds[1]*2,bounds[2]*2);
  const root=new T.Mesh(geometry,material);root.position.fromArray(position);root.frustumCulled=false;root.renderOrder=2;parent.add(root);
  const inverse=new T.Matrix4();
  return {root,material,uniforms,
    setDepthTexture(texture,width,height){if(texture&&!(width>0&&height>0))throw Error('Depth texture dimensions must be positive');uniforms.opaqueDepth.value=texture; if(texture)uniforms.volumeResolution.value.set(width,height);uniforms.useOpaqueDepth.value=texture?1:0;},
    update(camera,time){camera.updateMatrixWorld(true);root.updateWorldMatrix(true,false);inverse.copy(root.matrixWorld).invert();uniforms.eye.value.copy(camera.position).applyMatrix4(inverse);uniforms.clock.value=time;
      uniforms.clipToLocal.value.copy(inverse).multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);},
    dispose(){root.removeFromParent();geometry.dispose();material.dispose();}
  };
}
