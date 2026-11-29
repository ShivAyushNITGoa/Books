import * as T from '../../../engine/vendor/three.module.js';
import {ramp, mix} from '../direction/math.js';

const NIGHT = {sky: '#16273f', fog: '#1b3050', hemi: '#5f7ba8', ground: '#1d2f43', sun: '#9fb6dd', sunI: 0.55, hemiI: 0.55};
const DAY = {sky: '#bfd0c7', fog: '#bfd0c7', hemi: '#f9edce', ground: '#476e72', sun: '#ffe2b4', sunI: 2.4, hemiI: 1.85};
const DAWN = {sky: '#d8bfa8', fog: '#cbb9a6', hemi: '#ffe6c4', ground: '#5a6b66', sun: '#ffc890', sunI: 1.5, hemiI: 1.35};
const DUSK = {sky: '#c9a68e', fog: '#bfa291', hemi: '#ffdfb4', ground: '#4f5f60', sun: '#ffbe85', sunI: 1.35, hemiI: 1.2};

function lerpPalette(a, b, u) {
  const mixC = (x, y) => new T.Color(x).lerp(new T.Color(y), u);
  return {
    sky: mixC(a.sky, b.sky), fog: mixC(a.fog, b.fog), hemi: mixC(a.hemi, b.hemi),
    ground: mixC(a.ground, b.ground), sun: mixC(a.sun, b.sun),
    sunI: mix(a.sunI, b.sunI, u), hemiI: mix(a.hemiI, b.hemiI, u),
  };
}
/** env = {night, dawn, dusk} weights from stateAt; day = the remainder. */
function palette(env) {
  let p = lerpPalette(DAWN, DAY, 1 - env.dawn);
  if (env.dusk > 0) p = lerpPalette(p, DUSK, env.dusk);
  if (env.night > 0) p = lerpPalette(p, NIGHT, env.night);
  return p;
}

export function buildAtmosphere(scene) {
  const day = new T.Color(DAY.sky), under = new T.Color('#1d4b57');
  scene.background = day.clone(); scene.fog = new T.Fog(day, 700, 4200);
  const hemi = new T.HemisphereLight(DAY.hemi, DAY.ground, DAY.hemiI); scene.add(hemi);
  const sun = new T.DirectionalLight(DAY.sun, DAY.sunI); sun.position.set(-600, 900, -300); scene.add(sun);
  const rim = new T.DirectionalLight('#afd4d2', 0.7); rim.position.set(300, 200, 400); scene.add(rim);
  const skyUniforms = {tint: {value: new T.Color(1, 1, 1)}, dark: {value: 0}};
  const sky = new T.Mesh(new T.SphereGeometry(6200, 16, 10), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 tint;uniform float dark;void main(){vec3 n=normalize(v);float h=smoothstep(-.03,.8,n.y);
      vec3 c=mix(vec3(.77,.84,.77),vec3(.26,.55,.69),h);
      float cloud=sin(n.x*22.+sin(n.z*18.))*sin(n.z*27.);c=mix(c,vec3(.9,.9,.8),smoothstep(.72,.98,cloud)*smoothstep(.1,.3,n.y)*.45);
      float puff=sin(n.x*7.3+1.7)*sin(n.z*9.1-.6)+.35*sin(n.x*15.)*sin(n.z*13.+2.);c=mix(c,vec3(.96,.97,.95),smoothstep(.55,.95,puff)*smoothstep(.2,.55,n.y)*.6);
      c*=tint; c=mix(c,c*vec3(.12,.16,.30),dark);
      float star=step(.9978,fract(sin(dot(floor(n*300.),vec3(12.9898,78.233,45.164)))*43758.5453));
      c+=vec3(star)*dark*smoothstep(.08,.4,n.y)*.85;
      float moon=smoothstep(.99915,.99955,dot(n,normalize(vec3(-.42,.46,-.78))));
      c=mix(c,vec3(.93,.93,.85),moon*max(dark,.3)*.92);
      gl_FragColor=vec4(c,1.);}`,
  })); scene.add(sky);
  return {
    update(camera, state) {
      const p = palette(state.env || {night: 0, dawn: 0, dusk: 0});
      const underwater = 1 - ramp(-1, 0.8, camera.position.y);
      hemi.color.copy(p.hemi); hemi.groundColor.copy(p.ground); hemi.intensity = p.hemiI - underwater * 0.4;
      sun.color.copy(p.sun); sun.intensity = p.sunI;
      scene.fog.color.copy(p.fog).lerp(under, underwater);
      scene.background.copy(scene.fog.color);
      scene.fog.near = 700 * (1 - underwater) + 14 * underwater;
      scene.fog.far = 4200 * (1 - underwater) + 170 * underwater;
      skyUniforms.tint.value.copy(p.sky).multiplyScalar(1 / Math.max(0.2, new T.Color(DAY.sky).r));
      skyUniforms.dark.value = (state.env?.night || 0) * 0.85;
      sky.visible = underwater < 0.999; sky.position.copy(camera.position);
      return underwater;
    },
  };
}
