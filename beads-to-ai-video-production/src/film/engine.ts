import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { World, buildEnvironments } from "./world";
import { buildModern, buildSilicon, buildCorridor } from "./worldsTech";
import { buildWorkshop } from "./worldWorkshop";
import { buildAgora } from "./worldAgora";
import { buildStudy, buildSea } from "./worldsMisc";
import { buildMech } from "./worldMech";
import { buildLoomHall, buildAda } from "./worldLoom";
import { buildCensus, buildTuring, buildLabs } from "./worldElec";
import { buildSemi, buildPC } from "./worldSemi";
import { buildNet, buildDeep, buildRecap } from "./worldNet";
import { buildAI } from "./worldAI";
import { SHOTS, Shot, shotAt } from "./director";
import { CamKey, clamp, sampleKeys, smoother, tnoise, FILM } from "./util";

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uFade: { value: 0 },
    uFlash: { value: 0 },
    uVig: { value: 0.35 },
    uGrain: { value: 0.035 },
    uChroma: { value: 0.0016 },
    uWhip: { value: 0 },
    uSat: { value: 1.0 },
    uTint: { value: new THREE.Vector3(1, 1, 1) },
    uRes: { value: new THREE.Vector2(1280, 720) },
    uContrast: { value: 1.04 },
    uDof: { value: 0.5 },
    uDofIn: { value: 0.3 },
    uDofOut: { value: 0.85 },
    uBloomTint: { value: 1 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime,uFade,uFlash,uVig,uGrain,uChroma,uWhip,uSat,uContrast,uDof,uDofIn,uDofOut; uniform vec3 uTint; uniform vec2 uRes; varying vec2 vUv;
    vec3 grab(sampler2D t, vec2 uv){ return texture2D(t, uv).rgb; }
    void main(){
      vec2 uv=vUv; vec2 c=uv-0.5; float d=dot(c,c);
      vec3 col;
      if(uWhip>0.002){
        vec3 acc=vec3(0.0);
        for(int i=0;i<16;i++){ float f=float(i)/15.0-0.5; acc+=texture2D(tDiffuse, uv+vec2(f*uWhip,f*uWhip*0.12)).rgb; }
        col=acc/16.0;
      } else {
        vec2 ca = c*uChroma*(0.4+d*3.0);
        col = vec3(texture2D(tDiffuse,uv+ca).r, texture2D(tDiffuse,uv).g, texture2D(tDiffuse,uv-ca).b);
        // depth-of-field: sharp centre, progressively blurred toward the frame edge
        if(uDof>0.004){
          float rd = length(vec2(c.x*uRes.x/uRes.y, c.y));
          float blur = uDof*smoothstep(uDofIn, uDofOut, rd);
          if(blur>0.02){
            float rad = 0.028*blur;
            vec3 acc = col*1.6; float wsum = 1.6;
            for(int i=0;i<10;i++){
              float fi=float(i);
              float a = fi*2.39996 + uTime*0.0;
              float r = sqrt((fi+0.5)/10.0);
              vec2 off = vec2(cos(a), sin(a))*r*rad;
              off.x *= uRes.y/uRes.x;
              vec3 s = grab(tDiffuse, uv+off);
              float w = 1.0+dot(s,vec3(0.4));
              acc += s*w; wsum += w;
            }
            col = mix(col, acc/wsum, clamp(blur*1.15,0.0,1.0));
          }
        }
      }
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, uSat);
      col = (col-0.18)*uContrast+0.18;
      // split tone: cool shadows, warm highlights
      col = mix(col*vec3(0.93,0.99,1.09), col, smoothstep(0.0,0.42,l));
      col = mix(col, col*vec3(1.07,1.005,0.9), smoothstep(0.5,1.0,l));
      // gentle filmic shoulder so highlights roll off instead of clipping
      col = col/(1.0+max(col-vec3(0.82),vec3(0.0))*0.85);
      col *= uTint;
      col *= 1.0 - uVig*smoothstep(0.16,0.62,d*1.9);
      float g = fract(sin(dot(uv*uRes+fract(uTime)*61.7, vec2(12.9898,78.233)))*43758.5453);
      col += (g-0.5)*uGrain*(0.35+0.65*(1.0-clamp(l,0.0,1.0)));
      col = mix(col, vec3(1.0,0.96,0.88)*2.2, uFlash);
      col *= (1.0-uFade);
      gl_FragColor = vec4(max(col,0.0),1.0);
    }`,
};

export class Engine {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  renderPass: RenderPass;
  bloom: UnrealBloomPass;
  grade: ShaderPass;
  camera = new THREE.PerspectiveCamera(40, FILM.aspect, 0.05, 600);
  worlds!: Record<string, World>;
  cache: Record<string, World | undefined> = {};
  w = 1280;
  h = 720;
  tmp: number[] = [0, 0, 0, 0, 0, 0, 0];
  lastShot?: Shot;
  currentShot?: Shot;
  /** light-preview mode: skip the two most expensive post effects (bloom pass + depth-of-field) */
  fxLight = false;
  /** granular post-FX switches for preview players (all on = the authored cinema grade) */
  fx = { bloom: true, dof: true, grain: true, vig: true, chroma: true };

  constructor(canvas: HTMLCanvasElement, w = 1280, h = 720) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    buildEnvironments(this.renderer);
    const builders: Record<string, () => World> = {
      modern: buildModern, silicon: buildSilicon, corridor: buildCorridor, workshop: buildWorkshop, agora: buildAgora, study: buildStudy, sea: buildSea,
      mech: buildMech, loom: buildLoomHall, ada: buildAda, census: buildCensus, turing: buildTuring, labs: buildLabs, semi: buildSemi, pc: buildPC,
      net: buildNet, deep: buildDeep, recap: buildRecap, ai: buildAI,
    };
    this.worlds = {} as Record<string, World>;
    for (const k of Object.keys(builders)) Object.defineProperty(this.worlds, k, { get: () => (this.cache[k] ??= builders[k]()), enumerable: true });
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(1);
    this.renderPass = new RenderPass(this.worlds.modern.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.35, 0.6, 0.95);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
    this.setSize(w, h);
  }

  setSize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.grade.uniforms.uRes.value.set(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  isBuilt(name: string) {
    return !!this.cache[name];
  }
  /** free GPU/CPU memory of worlds the playhead has left (they are rebuilt on demand if revisited) */
  prune(t: number) {
    const keep = new Set<string>([this.currentShot?.world ?? ""]);
    for (const s of SHOTS) if (s.t1 > t - 25 && s.t0 < t + 22) keep.add(s.world);
    for (const k of Object.keys(this.cache)) {
      const w = this.cache[k];
      if (w && !keep.has(k)) { disposeScene(w.scene); this.cache[k] = undefined; }
    }
  }

  /** build a world ahead of time and compile its shaders, so the cut into it does not stall */
  warm(name: string) {
    const w = this.worlds[name];
    if (w) this.renderer.compile(w.scene, this.camera);
  }

  /** deterministic frame at film time t (seconds) */
  draw(t: number) {
    t = clamp(t, 0, FILM.duration - 1e-4);
    const shot = shotAt(t);
    this.currentShot = shot;
    const world = this.worlds[shot.world];
    const span = shot.t1 - shot.t0;
    const lu = (t - shot.t0) / span;
    // smootherstep everywhere except true tracking/fly-through shots: the camera settles in and out
    // of every phrase instead of arriving at a cut still travelling at full speed.
    // Carrington direction: the camera stays travelling through cuts (blend in linear
    // motion) and large scale changes run on a logarithmic optical clock, so time is
    // spent near the subject instead of crossing the last stretch in a few frames.
    let e = shot.ease === "lin" ? lu : 0.65 * smoother(lu) + 0.35 * lu;
    if (!shot.camFn && shot.cam && shot.cam.length > 1) {
      const k0 = shot.cam[0], k1 = shot.cam[shot.cam.length - 1];
      const da = Math.hypot(k0[1] - k0[4], k0[2] - k0[5], k0[3] - k0[6]);
      const db = Math.hypot(k1[1] - k1[4], k1[2] - k1[5], k1[3] - k1[6]);
      const rr = db / Math.max(da, 1e-6);
      if (Math.max(rr, 1 / rr) >= 2.2) e = Math.expm1(Math.log(rr) * e) / (rr - 1);
    }
    if (shot.camFn) {
      const r = shot.camFn(t);
      for (let i = 0; i < 7; i++) this.tmp[i] = r[i];
    } else sampleKeys(shot.cam as CamKey[], e, this.tmp);
    const [px, py, pz, lx, ly, lz, fov] = this.tmp;
    const cam = this.camera;
    const sh = shot.shake ?? 0.14;
    const sc = Math.max(0.0012, Math.hypot(px - lx, py - ly, pz - lz)) * 0.0016 * sh;
    cam.position.set(px + tnoise(t * 0.42, 1) * sc, py + tnoise(t * 0.38, 2) * sc, pz + tnoise(t * 0.4, 3) * sc);
    cam.lookAt(lx + tnoise(t * 0.34, 4) * sc * 0.6, ly + tnoise(t * 0.36, 5) * sc * 0.6, lz + tnoise(t * 0.32, 6) * sc * 0.6);
    if (shot.roll) cam.rotateZ(shot.roll * (shot.rollEnd !== undefined ? (1 - e) + shot.rollEnd * e : 1));
    cam.fov = fov;
    cam.near = shot.near ?? 0.05;
    cam.far = shot.far ?? 500;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    world.update(t, cam, { u: lu, t0: shot.t0, t1: shot.t1, id: shot.id });
    this.renderPass.scene = world.scene;
    this.renderPass.camera = cam;
    this.renderer.toneMappingExposure = shot.exposure ?? 1;
    this.bloom.enabled = !this.fxLight && this.fx.bloom;
    this.bloom.strength = shot.bloom ?? 0.35;
    this.bloom.threshold = shot.bloomThr ?? 0.9;
    const u = this.grade.uniforms;
    u.uTime.value = t;
    u.uVig.value = this.fx.vig ? shot.vig ?? 0.35 : 0;
    u.uGrain.value = this.fx.grain ? 0.035 : 0;
    u.uChroma.value = this.fx.chroma ? 0.0016 : 0;
    u.uSat.value = shot.sat ?? 1;
    const tint = shot.tint ?? [1, 1, 1];
    u.uTint.value.set(tint[0], tint[1], tint[2]);
    // fx: flash in/out, whip blur at cut edges, fades
    let flash = 0,
      whip = 0,
      fade = 0;
    const dtIn = t - shot.t0,
      dtOut = shot.t1 - t;
    if (shot.flashIn) flash = Math.max(flash, clamp(1 - dtIn / shot.flashIn) ** 2);
    if (shot.flashOut) flash = Math.max(flash, clamp(1 - dtOut / shot.flashOut) ** 3);
    if (shot.whipIn) whip = Math.max(whip, 0.025 * clamp(1 - dtIn / shot.whipIn) ** 2);
    if (shot.whipOut) whip = Math.max(whip, 0.025 * clamp(1 - dtOut / shot.whipOut) ** 2);
    if (shot.fadeIn) fade = Math.max(fade, clamp(1 - dtIn / shot.fadeIn));
    if (shot.fadeOut) fade = Math.max(fade, clamp(1 - dtOut / shot.fadeOut));
    const dof = this.fxLight || !this.fx.dof ? ([0, 0.3, 0.85] as [number, number, number]) : shot.dof ?? defaultDof(shot);
    u.uDof.value = dof[0];
    u.uDofIn.value = dof[1];
    u.uDofOut.value = dof[2];
    u.uFlash.value = flash;
    u.uWhip.value = whip;
    u.uFade.value = fade;
    this.composer.render();
    this.lastShot = shot;
    return shot;
  }
}

function defaultDof(shot: Shot): [number, number, number] {
  if (/Macro|Close|Over-shoulder|Insert|Top-down|push-in|Push-in/.test(shot.type)) return [0.55, 0.25, 0.85];
  if (/Establishing|Crane|Fly|Overhead|Overhead|Low skim|reveal|Reveal|sky|Sky|tilt|Tilt/.test(shot.type)) return [0.3, 0.4, 1.15];
  return [0.62, 0.3, 0.9];
}

export { SHOTS };

function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const x = o as unknown as { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[]; shadow?: { map?: THREE.WebGLRenderTarget | null }; dispose?: () => void };
    x.geometry?.dispose();
    const ms = x.material ? (Array.isArray(x.material) ? x.material : [x.material]) : [];
    for (const m of ms) {
      for (const k of Object.keys(m)) { const v = (m as unknown as Record<string, unknown>)[k] as THREE.Texture | undefined; if (v && v.isTexture) v.dispose(); }
      m.dispose();
    }
    x.shadow?.map?.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
  });
}
