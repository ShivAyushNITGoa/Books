import * as T from '../../../engine/vendor/three.module.js';
import {ramp, mix} from '../direction/math.js';

const DAY = {sky: '#9fc4d8', fog: '#b9cfd4', hemi: '#eaf2f4', ground: '#6d7f5a', sun: '#fff3d6', sunI: 2.2, hemiI: 1.5};
const DUSK = {sky: '#e0a878', fog: '#d9b394', hemi: '#ffdcb2', ground: '#6a5f52', sun: '#ffb46e', sunI: 1.6, hemiI: 1.2};

function lerpPalette(a, b, u) {
  const mixC = (x, y) => new T.Color(x).lerp(new T.Color(y), u);
  return {
    sky: mixC(a.sky, b.sky), fog: mixC(a.fog, b.fog), hemi: mixC(a.hemi, b.hemi),
    ground: mixC(a.ground, b.ground), sun: mixC(a.sun, b.sun),
    sunI: mix(a.sunI, b.sunI, u), hemiI: mix(a.hemiI, b.hemiI, u),
  };
}
function palette(env) {
  let p = DAY;
  if (env.dusk > 0) p = lerpPalette(DAY, DUSK, env.dusk);
  return p;
}

export function buildAtmosphere(scene) {
  const day = new T.Color(DAY.sky);
  scene.background = day.clone(); scene.fog = new T.Fog(day, 650, 3600);
  const hemi = new T.HemisphereLight(DAY.hemi, DAY.ground, DAY.hemiI); scene.add(hemi);
  const sun = new T.DirectionalLight(DAY.sun, DAY.sunI); sun.position.set(-700, 850, 250); scene.add(sun);
  const rim = new T.DirectionalLight('#cfe3e8', 0.55); rim.position.set(400, 260, -350); scene.add(rim);
  const skyUniforms = {tint: {value: new T.Color(1, 1, 1)}, warm: {value: 0}};
  const sky = new T.Mesh(new T.SphereGeometry(6200, 16, 10), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 tint;uniform float warm;void main(){vec3 n=normalize(v);float h=smoothstep(-.03,.8,n.y);
      vec3 c=mix(vec3(.72,.82,.86),vec3(.35,.58,.74),h);
      float puff=sin(n.x*7.3+1.7)*sin(n.z*9.1-.6)+.35*sin(n.x*15.)*sin(n.z*13.+2.);
      c=mix(c,vec3(.97,.97,.95),smoothstep(.5,.95,puff)*smoothstep(.16,.5,n.y)*.75);
      float band=sin(n.x*22.+sin(n.z*18.))*sin(n.z*27.);
      c=mix(c,vec3(.9,.9,.88),smoothstep(.75,.99,band)*smoothstep(.1,.3,n.y)*.35);
      c*=tint;
      c=mix(c,c*vec3(1.25,.92,.72)+vec3(.06,.02,0.),warm);
      gl_FragColor=vec4(c,1.);}`,
  })); scene.add(sky);
  return {
    update(camera, state) {
      const p = palette(state.env || {dusk: 0});
      hemi.color.set(p.hemi); hemi.groundColor.set(p.ground); hemi.intensity = p.hemiI;
      sun.color.set(p.sun); sun.intensity = p.sunI;
      scene.fog.color.set(p.fog);
      scene.background.copy(scene.fog.color);
      skyUniforms.tint.value.set(p.sky).multiplyScalar(1 / Math.max(0.2, new T.Color(DAY.sky).r));
      skyUniforms.warm.value = state.env?.dusk || 0;
      sky.visible = true; sky.position.copy(camera.position);
      return 0;
    },
  };
}
