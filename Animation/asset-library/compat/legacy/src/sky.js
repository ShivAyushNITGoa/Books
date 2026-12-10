import * as THREE from '../../../../engine/vendor/three.module.js';

// Sky shader sphere. Back-side rendered, no depth write, so it always sits
// behind the scene. Supports day/night, overcast, sun and moon glow, and
// animated stars. The returned `uniforms` object is driven each frame by the
// caller (see the sailing-stones `animateWorld` for the update pattern).

/**
 * Create a sky dome mesh and return its material uniforms for animation.
 *
 * @param {THREE.Scene} scene
 * @returns {{mesh:THREE.Mesh, material:THREE.ShaderMaterial, uniforms:object}}
 */
export function createSky(scene) {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(-30, 55, 40).normalize() },
    uMoonDir: { value: new THREE.Vector3(28, 48, -34).normalize() },
    uNight: { value: 0 },
    uOvercast: { value: 0 },
    uDayTop: { value: new THREE.Color(0x6ea8d8) },
    uDayHorizon: { value: new THREE.Color(0xe8dcc0) },
    uNightTop: { value: new THREE.Color(0x0b1730) },
    uNightHorizon: { value: new THREE.Color(0x233858) },
    uSunColor: { value: new THREE.Color(0xffe9c4) },
    uMoonColor: { value: new THREE.Color(0xdfe7ff) },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    vertexShader: `varying vec3 vDir;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vDir=normalize(mv.xyz);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `
   uniform vec3 uSunDir,uMoonDir,uDayTop,uDayHorizon,uNightTop,uNightHorizon,uSunColor,uMoonColor;
   uniform float uNight,uOvercast,uTime;varying vec3 vDir;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){
    float y=clamp(vDir.y*.5+.5,0.,1.);
    vec3 day=mix(uDayHorizon,uDayTop,pow(y,.75));
    vec3 night=mix(uNightHorizon,uNightTop,pow(y,.7));
    vec3 col=mix(day,night,uNight);
    float sd=max(dot(vDir,uSunDir),0.);
    col+=uSunColor*(pow(sd,900.)*2.2+pow(sd,12.)*.22)*(1.-uNight*.65);
    float md=max(dot(vDir,uMoonDir),0.);
    col+=uMoonColor*(pow(md,700.)*1.7+pow(md,10.)*.16)*uNight;
    vec2 sp=vDir.xz/(abs(vDir.y)+.12)*48.;vec2 ip=floor(sp);
    float star=step(.984,hash(ip))*smoothstep(.0,.03,vDir.y)*uNight*(.75+.25*sin(uTime*2.+hash(ip)*6.28));
    col+=vec3(star)*.95;
    col=mix(col,vec3(.62,.68,.72),uOvercast*.45);
    gl_FragColor=vec4(col,1.);
   }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(430, 36, 28), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  scene.add(mesh);
  return { mesh, material, uniforms };
}
