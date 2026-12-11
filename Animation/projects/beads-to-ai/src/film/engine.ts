import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { World, buildEnvironments } from "./world";
import { CamKey, clamp, easeInOut, easeOut, sampleKeys, tnoise, FILM, GRADE_DEFAULT } from "./util";
import { shotAt } from "./director";
import type { Shot } from "./types";

/* ------------------------------------------------------------------ */
/* Depth of field — depth-driven gather bokeh                          */
/* ------------------------------------------------------------------ */
/*
 * Three.js post-processing has no depth texture for the main render, so the
 * pass rebuilds one: the shot's scene is rendered once with a depth-only
 * override material into a small target, and the radial gather reads it.
 * The depth target is half resolution because a circle-of-confusion field is
 * smooth by construction; the diffusion it drives happens at full res.
 */

const depthVert = /* glsl */ `
  varying float vDepth;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const depthFrag = /* glsl */ `
  varying float vDepth;
  void main() { gl_FragColor = vec4(vDepth, 0.0, 0.0, 1.0); }
`;

const dofFrag = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform sampler2D tDepth;
  uniform vec2 uRes;
  uniform float uFocus, uRange, uMax;
  varying vec2 vUv;

  float coc(vec2 uv) {
    float d = texture2D(tDepth, uv).r;
    float c = clamp(abs(d - uFocus) / uRange, 0.0, 1.0);
    return pow(c, 1.3) * uMax;
  }
  void main() {
    vec3 base = texture2D(tDiffuse, vUv).rgb;
    float c0 = coc(vUv);
    float maxR = c0 * uRes.y;
    if (maxR < 0.7) { gl_FragColor = vec4(base, 1.0); return; }
    vec3 acc = base * 2.0;
    float wsum = 2.0;
    for (int i = 0; i < 24; i++) {
      float fi = float(i);
      float a = fi * 2.39996323;
      float r = sqrt((fi + 0.55) / 24.0);
      vec2 off = vec2(cos(a), sin(a)) * r * maxR;
      vec2 uv = vUv + off / uRes;
      vec3 s = texture2D(tDiffuse, uv).rgb;
      float sc = coc(uv);
      float w = (sc * uRes.y >= length(off) * 0.70) ? 1.0 : 0.0;
      w *= 1.0 + 1.3 * max(dot(s, vec3(0.333)) - 0.22, 0.0);   // bright-sample lift
      acc += s * w;
      wsum += w;
    }
    vec3 blurred = acc / max(wsum, 0.0001);
    gl_FragColor = vec4(mix(base, blurred, clamp(c0 * 2.4, 0.0, 1.0)), 1.0);
  }
`;

class DepthOfFieldPass extends ShaderPass {
  depthTarget: THREE.WebGLRenderTarget;
  depthMat: THREE.ShaderMaterial;
  sceneRef?: THREE.Scene;
  camera?: THREE.PerspectiveCamera;
  focus = 3;
  range = 2;
  max = 0.012;
  onBeforeRender?: () => void;
  onDepth?: (ms: number) => void;

  constructor(w: number, h: number) {
    super({
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: null },
        uRes: { value: new THREE.Vector2(w, h) },
        uFocus: { value: 3 },
        uRange: { value: 2 },
        uMax: { value: 0.012 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: dofFrag,
    });
    this.depthTarget = new THREE.WebGLRenderTarget(Math.ceil(w / 2), Math.ceil(h / 2), {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      type: THREE.HalfFloatType,
      depthBuffer: true,
    });
    this.depthMat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: depthVert,
      fragmentShader: depthFrag,
      side: THREE.DoubleSide,
    });
  }

  setSize(w: number, h: number) {
    this.depthTarget.setSize(Math.ceil(w / 2), Math.ceil(h / 2));
    this.uniforms.uRes.value.set(w, h);
  }

  attach(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    this.sceneRef = scene;
    this.camera = camera;
  }

  render(
    renderer: THREE.WebGLRenderer,
    writeBuffer: THREE.WebGLRenderTarget,
    readBuffer: THREE.WebGLRenderTarget,
    deltaTime?: number,
    maskActive?: boolean,
  ) {
    if (this.enabled && this.sceneRef && this.camera) {
      const scene = this.sceneRef;
      const cam = this.camera;
      const bg = scene.background;
      const fog = scene.fog;
      const ov = scene.overrideMaterial;
      const prevRT = renderer.getRenderTarget();
      const tDepth = performance.now();
      scene.overrideMaterial = this.depthMat;
      scene.background = null;
      scene.fog = null;
      renderer.setRenderTarget(this.depthTarget);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(scene, cam);
      this.onDepth?.(performance.now() - tDepth);
      renderer.setRenderTarget(prevRT);
      scene.overrideMaterial = ov;
      scene.background = bg;
      scene.fog = fog;
      this.uniforms.tDepth.value = this.depthTarget.texture;
      this.uniforms.uFocus.value = this.focus;
      this.uniforms.uRange.value = this.range;
      this.uniforms.uMax.value = this.enabled ? this.max : 0;
    }
    super.render(renderer, writeBuffer, readBuffer, deltaTime ?? 0, maskActive ?? false);
  }
}

/* ------------------------------------------------------------------ */
/* Grade: filmic curve, split tone, halation, grain, vignette, flash   */
/* ------------------------------------------------------------------ */

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    tBloom: { value: null },
    uTime: { value: 0 },
    uFade: { value: 0 },
    uFlash: { value: 0 },
    uVig: { value: 0.34 },
    uGrain: { value: 0.035 },
    uChroma: { value: 0.0011 },
    uWhip: { value: 0 },
    uSat: { value: 1.0 },
    uContrast: { value: 1.05 },
    uLift: { value: 0.006 },
    uShadow: { value: new THREE.Vector3(0.94, 0.99, 1.08) },
    uHigh: { value: new THREE.Vector3(1.07, 1.0, 0.92) },
    uHalation: { value: 0.3 },
    uHalationAmt: { value: 1.0 },
    uChromaAmt: { value: 1.0 },
    uRes: { value: new THREE.Vector2(1280, 720) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse, tBloom;
    uniform float uTime,uFade,uFlash,uVig,uGrain,uChroma,uWhip,uSat,uContrast,uLift,uHalation,uHalationAmt,uChromaAmt;
    uniform vec3 uShadow,uHigh; uniform vec2 uRes;
    varying vec2 vUv;

    vec3 fetch(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }

    void main(){
      vec2 uv = vUv, c = uv - 0.5;
      float d = dot(c,c);
      vec3 col;
      if (uWhip > 0.002) {
        vec3 acc = vec3(0.0);
        for (int i=0;i<16;i++){ float f=float(i)/15.0-0.5; acc += fetch(uv + vec2(f*uWhip, f*uWhip*0.10)); }
        col = acc/16.0;
      } else if (uChromaAmt > 0.001) {
        vec2 ca = c*uChroma*uChromaAmt*(0.35+d*3.0);
        col = vec3(fetch(uv+ca).r, fetch(uv).g, fetch(uv-ca).b);
      } else {
        col = fetch(uv);
      }

      // ---- halation: warm wide glow around highlights (film, not "bloom") ----
      if (uHalation > 0.002 && uHalationAmt > 0.001) {
        vec3 h = vec3(0.0);
        float r = 0.012;
        for (int i=0;i<12;i++){
          float a = float(i)*2.39996323;
          vec2 o = vec2(cos(a), sin(a)) * r * (0.4 + float(i)/11.0);
          o.x *= uRes.y/uRes.x;
          h += fetch(uv+o);
        }
        h /= 12.0;
        float lum = max(dot(h, vec3(0.2126,0.7152,0.0722)) - 0.62, 0.0);
        col += vec3(1.0, 0.42, 0.20) * lum * uHalation * uHalationAmt * 1.6;
      }

      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, uSat);
      col = (col - 0.18) * uContrast + 0.18;
      col += uLift * (1.0 - smoothstep(0.0,0.25,l));
      // split tone
      col *= mix(uShadow, vec3(1.0), smoothstep(0.0, 0.45, l));
      col *= mix(vec3(1.0), uHigh, smoothstep(0.55, 1.0, l));
      // filmic shoulder + toe (keeps highlights from clipping to white)
      col = col / (1.0 + max(col - vec3(0.80), vec3(0.0)) * 0.9);
      col = max(col, vec3(0.0));
      // vignette
      col *= 1.0 - uVig*smoothstep(0.14, 0.62, d*1.9);
      // grain, heavier in shadows
      float g = fract(sin(dot(uv*uRes + fract(uTime)*61.7, vec2(12.9898,78.233)))*43758.5453);
      col += (g-0.5) * uGrain * (0.32 + 0.68*(1.0-clamp(l,0.0,1.0)));
      // cut flash
      col = mix(col, vec3(1.0,0.97,0.90)*2.4, uFlash);
      col *= (1.0-uFade);
      gl_FragColor = vec4(max(col,0.0), 1.0);
    }`,
};

/* ------------------------------------------------------------------ */

export interface DrawOptions {
  /** render every world once to compile shaders before timed draws */
  warm?: boolean;
}

export class Engine {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  renderPass: RenderPass;
  dof: DepthOfFieldPass;
  bloom: UnrealBloomPass;
  grade: ShaderPass;
  camera = new THREE.PerspectiveCamera(40, FILM.aspect, 0.05, 900);
  worlds: Record<string, World> = {};
  w = 1280;
  h = 720;
  tmp: number[] = [0, 0, 0, 0, 0, 0, 0];
  currentShot?: Shot;
  lastDrawMs = 0;
  /** per-stage cost of the last draw (ms) — the preview HUD shows this */
  profile = { world: 0, depth: 0, composite: 0, total: 0 };
  enabledDof = true;
  /** grade detail: "full" renders halation + chromatic aberration, "lite" skips both */
  detail: "full" | "lite" = "full";

  constructor(canvas: HTMLCanvasElement, w = 1280, h = 720) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    buildEnvironments(this.renderer);
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(1);
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera);
    this.composer.addPass(this.renderPass);
    this.dof = new DepthOfFieldPass(w, h);
    this.dof.onDepth = (ms) => {
      this.profile.depth = ms;
    };
    this.composer.addPass(this.dof);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.32, 0.62, 0.9);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass(GradeShader);
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
    this.setSize(w, h);
  }

  /** Build all worlds. Call once, after construction. */
  mount(worlds: Record<string, World>) {
    this.worlds = worlds;
    const first = Object.values(worlds)[0];
    if (first) this.renderPass.scene = first.scene;
  }

  setSize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.dof.setSize(w, h);
    this.grade.uniforms.uRes.value.set(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** deterministic frame at film time t (seconds) */
  draw(t: number): Shot {
    const t0ms = performance.now();
    t = clamp(t, 0, FILM.duration - 1e-4);
    const shot = shotAt(t);
    this.currentShot = shot;
    const world = this.worlds[shot.world];
    if (!world) throw new Error(`world "${shot.world}" not mounted (shot ${shot.id})`);
    const span = Math.max(1e-3, shot.t1 - shot.t0);
    const lu = (t - shot.t0) / span;
    const e =
      shot.ease === "io"
        ? easeInOut(lu)
        : shot.ease === "out"
          ? easeOut(lu)
          : shot.ease === "lin"
            ? lu
            : lu * lu * (3 - 2 * lu) * 0.6 + lu * 0.4;
    if (shot.camFn) {
      const r = shot.camFn(t);
      for (let i = 0; i < 7; i++) this.tmp[i] = r[i];
    } else sampleKeys(shot.cam as CamKey[], e, this.tmp);

    const [px, py, pz, lx, ly, lz, fov] = this.tmp;
    const cam = this.camera;
    const sh = shot.shake ?? 0.35;
    const dist = Math.hypot(px - lx, py - ly, pz - lz);
    const sc = Math.max(0.0015, dist) * 0.0035 * sh;
    cam.position.set(px + tnoise(t * 0.9, 1) * sc, py + tnoise(t * 0.8, 2) * sc, pz + tnoise(t * 0.85, 3) * sc);
    cam.lookAt(lx + tnoise(t * 0.7, 4) * sc * 0.6, ly + tnoise(t * 0.75, 5) * sc * 0.6, lz + tnoise(t * 0.65, 6) * sc * 0.6);
    if (shot.roll) cam.rotateZ(shot.roll * (shot.rollEnd !== undefined ? 1 - e + shot.rollEnd * e : 1));
    cam.fov = fov;
    cam.near = shot.near ?? 0.05;
    cam.far = shot.far ?? 900;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    const tw = performance.now();
    world.update(t, cam, { u: lu, t0: shot.t0, t1: shot.t1, id: shot.id, shot });
    const tWorld = performance.now() - tw;

    this.renderPass.scene = world.scene;
    this.renderPass.camera = cam;
    this.dof.attach(world.scene, cam);

    // --- optics ---
    const grade = { ...GRADE_DEFAULT, ...(shot.grade ?? {}) };
    const dofOn = this.enabledDof && shot.dof;
    if (dofOn && shot.dof) {
      const d = shot.dof;
      const focus = d.focus > 0 ? d.focus : dist;
      const u = lu;
      this.dof.focus = d.pullTo && d.pullTo > 0 ? focus + (d.pullTo - focus) * clamp(u) : focus;
      this.dof.range = d.range;
      this.dof.max = d.max;
      this.dof.enabled = true;
    } else {
      this.dof.enabled = false;
    }

    this.renderer.toneMappingExposure = shot.exposure ?? 1;
    this.bloom.strength = shot.bloom ?? 0.3;
    this.bloom.threshold = shot.bloomThr ?? 0.9;

    const u = this.grade.uniforms;
    const full = this.detail === "full";
    u.uHalationAmt.value = full ? 1 : 0;
    u.uChromaAmt.value = full ? 1 : 0;
    u.uTime.value = t;
    u.uVig.value = shot.vig ?? grade.vig;
    u.uSat.value = shot.sat ?? grade.sat;
    u.uGrain.value = grade.grain;
    u.uHalation.value = grade.halation;
    u.uContrast.value = grade.contrast;
    u.uLift.value = grade.lift;
    u.uShadow.value.set(...grade.shadow);
    u.uHigh.value.set(...grade.high);

    let flash = 0,
      whip = 0,
      fade = 0;
    const dtIn = t - shot.t0,
      dtOut = shot.t1 - t;
    if (shot.flashIn) flash = Math.max(flash, clamp(1 - dtIn / shot.flashIn) ** 2);
    if (shot.flashOut) flash = Math.max(flash, clamp(1 - dtOut / shot.flashOut) ** 3);
    if (shot.whipIn) whip = Math.max(whip, 0.09 * clamp(1 - dtIn / shot.whipIn) ** 2);
    if (shot.whipOut) whip = Math.max(whip, 0.09 * clamp(1 - dtOut / shot.whipOut) ** 2);
    if (shot.fadeIn) fade = Math.max(fade, clamp(1 - dtIn / shot.fadeIn));
    if (shot.fadeOut) fade = Math.max(fade, clamp(1 - dtOut / shot.fadeOut));
    u.uFlash.value = flash;
    u.uWhip.value = whip;
    u.uFade.value = fade;

    this.composer.render();
    this.lastDrawMs = performance.now() - t0ms;
    this.profile.world = tWorld;
    this.profile.total = this.lastDrawMs;
    this.profile.composite = this.lastDrawMs - tWorld;
    return shot;
  }
}

