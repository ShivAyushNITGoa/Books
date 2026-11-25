import * as T from '../../../engine/vendor/three.module.js';
import {mix} from '../direction/math.js';

const DAY = {sky: '#9fc4d8', fog: '#b9cfd4', hemi: '#eaf2f4', ground: '#6d7f5a', sun: '#fff3d6', sunI: 2.2, hemiI: 1.5};
const DUSK = {sky: '#e0a878', fog: '#d9b394', hemi: '#f5e1ca', ground: '#6a675c', sun: '#ffc18b', sunI: 1.6, hemiI: 1.2};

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
  // Key light shadows follow the current focus so every settled beat gets a
  // crisp, close-range shadow map without covering the whole 3 km world.
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 40; sun.shadow.camera.far = 620;
  sun.shadow.camera.left = -150; sun.shadow.camera.right = 150;
  sun.shadow.camera.top = 150; sun.shadow.camera.bottom = -150;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  scene.add(sun.target);
  const rim = new T.DirectionalLight('#cfe3e8', 0.55); rim.position.set(400, 260, -350); scene.add(rim);
  const skyUniforms = {
    tint: {value: new T.Color(1, 1, 1)}, warm: {value: 0},
    sunDir: {value: new T.Vector3(-0.55, 0.66, 0.19).normalize()},
  };
  const sky = new T.Mesh(new T.SphereGeometry(6200, 24, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 tint;uniform float warm;uniform vec3 sunDir;
      void main(){vec3 n=normalize(v);float h=smoothstep(-.03,.8,n.y);
      vec3 c=mix(vec3(.55,.67,.72),vec3(.12,.30,.50),h);
      // sun disc + halo
      float sd=dot(n,normalize(sunDir));
      c+=vec3(1.,.95,.8)*smoothstep(.9985,.99965,sd)*.9;
      c+=vec3(1.,.9,.72)*pow(max(sd,0.),90.)*.35;
      // two cloud decks: soft cumulus + high streaks
      float puff=sin(n.x*7.3+1.7)*sin(n.z*9.1-.6)+.35*sin(n.x*15.)*sin(n.z*13.+2.);
      c=mix(c,vec3(.97,.97,.95),smoothstep(.5,.95,puff)*smoothstep(.16,.5,n.y)*.8);
      float band=sin(n.x*22.+sin(n.z*18.))*sin(n.z*27.);
      c=mix(c,vec3(.9,.9,.88),smoothstep(.75,.99,band)*smoothstep(.1,.3,n.y)*.4);
      float streak=sin(n.x*3.1+n.z*2.2+1.3)*sin(n.z*4.4-.7);
      c=mix(c,vec3(.93,.94,.93),smoothstep(.62,.98,streak)*smoothstep(.35,.75,n.y)*.35);
      // horizon haze
      c=mix(c,vec3(.82,.87,.87),(1.-smoothstep(-.02,.14,n.y))*.75);
      c*=tint;
      c=mix(c,c*vec3(1.25,.92,.72)+vec3(.06,.02,0.),warm);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  })); scene.add(sky);
  return {
    update(camera, state) {
      const p = palette(state.env || {dusk: 0});
      hemi.color.set(p.hemi); hemi.groundColor.set(p.ground); hemi.intensity = p.hemiI;
      sun.color.set(p.sun); sun.intensity = p.sunI;
      scene.fog.color.set(p.fog);
      scene.background.copy(scene.fog.color);
      skyUniforms.tint.value.set(1, 1, 1);
      skyUniforms.warm.value = state.env?.dusk || 0;
      sky.visible = true; sky.position.copy(camera.position);
      // Park the shadow frustum on the authored focus (falls back to the aim).
      const f = state.focus || state.aim || [0, 0, 0];
      const dusk=state.env?.dusk || 0;
      // Continuous sunset avoids the old mid-shot shadow-direction jump.
      const off = [mix(-110,-150,dusk),mix(150,85,dusk),mix(55,80,dusk)];
      const distance=camera.position.distanceTo(new T.Vector3(...f));
      const span=Math.max(32,Math.min(150,25+distance*.48));
      const shadowCamera=sun.shadow.camera;
      shadowCamera.left=shadowCamera.bottom=-span;shadowCamera.right=shadowCamera.top=span;
      shadowCamera.updateProjectionMatrix();
      sun.position.set(f[0] + off[0], f[1] + off[1], f[2] + off[2]);
      sun.target.position.set(f[0], f[1], f[2]);
      sun.target.updateMatrixWorld();
      skyUniforms.sunDir.value.set(...off).normalize();
      return 0;
    },
  };
}
