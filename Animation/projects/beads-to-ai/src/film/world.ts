import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { drawTex, texClouds, texGlow } from "./tex";
import { rng } from "./util";

export interface ShotCtx {
  u: number; // 0..1 inside the shot
  t0: number;
  t1: number;
  id: string;
}
export interface World {
  scene: THREE.Scene;
  update(t: number, cam: THREE.PerspectiveCamera, ctx: ShotCtx): void;
}

export const ENV: { room?: THREE.Texture; day?: THREE.Texture; warm?: THREE.Texture; dark?: THREE.Texture } = {};

/* ------------------------------------------------------------------ */
/* Sky dome                                                            */
/* ------------------------------------------------------------------ */
export interface SkyOpts {
  top: number;
  horizon: number;
  ground?: number;
  sunDir?: THREE.Vector3;
  sunColor?: number;
  stars?: number;
  clouds?: number;
  moonDir?: THREE.Vector3;
  moon?: number;
  cloudTint?: number;
}
export function makeSky(o: SkyOpts) {
  const u = {
    uTop: { value: new THREE.Color(o.top) },
    uHor: { value: new THREE.Color(o.horizon) },
    uGround: { value: new THREE.Color(o.ground ?? o.horizon) },
    uSunDir: { value: (o.sunDir ?? new THREE.Vector3(0.3, 0.5, -0.8)).clone().normalize() },
    uSunCol: { value: new THREE.Color(o.sunColor ?? 0xfff2d0) },
    uStars: { value: o.stars ?? 0 },
    uClouds: { value: o.clouds ?? 0 },
    uCloudTint: { value: new THREE.Color(o.cloudTint ?? 0xffffff) },
    uMoonDir: { value: (o.moonDir ?? new THREE.Vector3(-0.4, 0.6, -0.7)).clone().normalize() },
    uMoon: { value: o.moon ?? 0 },
    uTime: { value: 0 },
    uTex: { value: texClouds(5) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w*0.9999; }`,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uTop,uHor,uGround,uSunDir,uSunCol,uMoonDir,uCloudTint; uniform float uStars,uClouds,uMoon,uTime; uniform sampler2D uTex;
      float h31(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = mix(uHor, uTop, pow(clamp(y,0.0,1.0), 0.55));
        col = mix(col, uGround, smoothstep(0.0,-0.25,y));
        float s = max(dot(d,uSunDir),0.0);
        col += uSunCol*(pow(s,1400.0)*40.0 + pow(s,60.0)*0.9 + pow(s,8.0)*0.28 + pow(s,2.0)*0.06);
        if(uClouds>0.001 && y>0.0){
          vec2 uv = d.xz/(y+0.22)*0.55 + vec2(uTime*0.004,0.0);
          float c = texture2D(uTex, uv).r * uClouds * smoothstep(0.0,0.25,y);
          col = mix(col, uCloudTint*(0.75+0.5*pow(s,3.0)), clamp(c,0.0,0.9));
        }
        if(uStars>0.001 && y>-0.02){
          vec3 q = floor(d*340.0); float r = h31(q);
          float st = step(0.9965, r) * (0.5+0.5*sin(uTime*2.0+r*60.0));
          col += vec3(st) * uStars * smoothstep(0.0,0.2,y);
        }
        if(uMoon>0.001){
          float m = dot(d,uMoonDir);
          col += vec3(0.95,0.95,1.0)*smoothstep(0.9993,0.9997,m)*uMoon*2.0 + vec3(0.5,0.55,0.7)*pow(max(m,0.0),90.0)*0.25*uMoon;
        }
        gl_FragColor = vec4(col,1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, u };
}

export function buildEnvironments(renderer: THREE.WebGLRenderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  ENV.room = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const mk = (o: SkyOpts) => {
    const s = new THREE.Scene();
    const sky = makeSky(o);
    s.add(sky.mesh);
    // add a warm ground bounce
    return pm.fromScene(s, 0, 0.1, 1000).texture;
  };
  ENV.day = mk({ top: 0x4f86c8, horizon: 0xdfe9ef, ground: 0xb7a583, sunDir: new THREE.Vector3(0.4, 0.55, -0.6), sunColor: 0xfff0cf });
  ENV.warm = mk({ top: 0x6b8fb8, horizon: 0xffc58a, ground: 0x8a6a4a, sunDir: new THREE.Vector3(0.2, 0.12, -0.9), sunColor: 0xffb060 });
  ENV.dark = mk({ top: 0x050a14, horizon: 0x16243a, ground: 0x05070b, sunDir: new THREE.Vector3(0, -1, 0), sunColor: 0x000000 });
  pm.dispose();
}

/* ------------------------------------------------------------------ */
/* dust motes / particles                                              */
/* ------------------------------------------------------------------ */
export function makeDust(count: number, box: THREE.Vector3, center: THREE.Vector3, size = 0.02, color = 0xfff0cc, opacity = 0.6, speed = 0.04, seed = 4) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    base[i * 3] = (r() - 0.5) * box.x;
    base[i * 3 + 1] = (r() - 0.5) * box.y;
    base[i * 3 + 2] = (r() - 0.5) * box.z;
    vel[i * 3] = (r() - 0.5) * speed;
    vel[i * 3 + 1] = (r() - 0.3) * speed * 0.4;
    vel[i * 3 + 2] = (r() - 0.5) * speed;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: texGlow(), color, size, sizeAttenuation: true, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  const update = (t: number) => {
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 3; k++) {
        const L = k === 0 ? box.x : k === 1 ? box.y : box.z;
        let v = base[i * 3 + k] + vel[i * 3 + k] * t + Math.sin(t * 0.7 + i * 1.7 + k) * L * 0.004;
        v = ((((v + L / 2) % L) + L) % L) - L / 2;
        pos[i * 3 + k] = v + (k === 0 ? center.x : k === 1 ? center.y : center.z);
      }
    }
    geo.attributes.position.needsUpdate = true;
  };
  update(0);
  return { points: pts, update };
}

/** soft light shaft: three crossed tapered quads (additive) */
export function makeShaft(len: number, w0: number, w1: number, color = 0xffe2a8, opacity = 0.18) {
  const tex = drawTex(64, 128, (c, w, h) => {
    const im = c.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const hx = Math.sin((x / (w - 1)) * Math.PI);
        const vy = 1 - y / (h - 1);
        const a = Math.pow(hx, 1.6) * (0.25 + 0.75 * vy) * Math.min(1, (1 - vy) * 8 + 0.15) * 255;
        const i = (y * w + x) * 4;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
        im.data[i + 3] = a;
      }
    c.putImageData(im, 0, 0);
  });
  const g = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const geo = new THREE.PlaneGeometry(1, len, 1, 1);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const top = p.getY(i) > 0;
      p.setX(i, p.getX(i) * 2 * (top ? w0 : w1));
      p.setY(i, p.getY(i) - len / 2);
    }
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: opacity * 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    m.rotation.y = (k * Math.PI) / 3;
    m.renderOrder = 5;
    g.add(m);
  }
  return g as unknown as THREE.Mesh;
}

export function glowSprite(color: number, size: number, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity }));
  s.scale.set(size, size, 1);
  return s;
}
