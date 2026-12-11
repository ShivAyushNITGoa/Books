import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {buildWorld} from './worlds/index.js';
import {chapterAt, shotAt} from './timeline.js';
import {shotRig} from './camera.js';
import {clamp} from './gfx.js';
import {BEATS} from '../data/beats.js';

const GRADE_VERTEX = `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;

const GRADE_FRAGMENT = `
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uFade;
uniform vec2 uResolution;
varying vec2 vUv;
float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main(){
  vec2 uv = vUv;
  vec3 c = texture2D(tDiffuse, uv).rgb;
  float d = distance(uv, vec2(0.5));
  float ca = 0.0016 + d * 0.0022;
  c.r = texture2D(tDiffuse, uv + vec2(ca, 0.0)).r;
  c.b = texture2D(tDiffuse, uv - vec2(ca, 0.0)).b;
  c = c / (c + vec3(0.74)) * 1.07;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c += vec3(0.018, 0.006, -0.012) * (1.0 - smoothstep(0.0, 0.62, lum));
  c += vec3(0.012, 0.006, 0.0) * smoothstep(0.55, 1.0, lum);
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.12);
  float v = smoothstep(0.92, 0.22, d);
  c *= 0.84 + 0.16 * v;
  float n = hash21(uv * uResolution + fract(uTime) * 37.7);
  c += (n - 0.5) * 0.018;
  c *= uFade;
  gl_FragColor = vec4(c, 1.0);
}
`;


export function collectEmphasis(group, pois) {
  const map = new Map();
  if (!group || !pois) return map;
  group.updateMatrixWorld(true);
  for (const [key, poi] of Object.entries(pois)) {
    const hits = [];
    group.traverse(obj => {
      if (!obj.isMesh || !obj.material || obj.material.emissiveIntensity === undefined) return;
      if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
      const bb = obj.geometry.boundingBox;
      if (!bb) return;
      const centre = new THREE.Vector3(
        (bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2
      ).applyMatrix4(obj.matrixWorld);
      const d = Math.hypot(centre.x - poi.c[0], centre.y - poi.c[1], centre.z - poi.c[2]);
      hits.push({ d, material: obj.material, base: obj.material.emissiveIntensity });
    });
    hits.sort((a, b) => a.d - b.d);
    const near = hits[0];
    if (!near || near.d > 0.95) { map.set(key, []); continue; }
    map.set(key, hits.filter(h => h.d <= near.d + 0.16).slice(0, 8));
  }
  return map;
}

export class DocRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.failed = false;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.failed = true;
    }, false);
    this.renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#05080d');
    this.camera = new THREE.PerspectiveCamera(38, canvas.width / canvas.height, 0.05, 400);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(canvas.width, canvas.height), 1.0, 0.45, 0.92);
    this.composer.addPass(this.bloom);
    this.grade = new ShaderPass({
      uniforms: {
        tDiffuse: {value: null},
        uTime: {value: 0},
        uFade: {value: 1},
        uResolution: {value: new THREE.Vector2(canvas.width, canvas.height)},
      },
      vertexShader: GRADE_VERTEX,
      fragmentShader: GRADE_FRAGMENT,
    });
    this.composer.addPass(this.grade);

    this.chapterId = null;
    this.world = null;
    this.pois = null;
    this.rig = null;
    this.shotId = null;
    this.fade = 1;
    this.emphasis = new Map();
    this.beatPoi = null;
    this.beatLevel = 0;
  }

  setSize(width, height) {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.composer.setSize(width, height);
    this.bloom.setSize(width, height);
    this.grade.uniforms.uResolution.value.set(width, height);
  }

  disposeWorld() {
    if (!this.world) return;
    const group = this.world.group;
    group.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap']) {
            const t = m[key];
            if (t && t.isTexture) t.dispose();
          }
          if (m && typeof m.dispose === 'function') m.dispose();
        }
      }
    });
    this.scene.remove(group);
    this.world = null;
    this.pois = null;
    this.rig = null;
    this.shotId = null;
  }

  buildEmphasis() {
    this.emphasis = collectEmphasis(this.world ? this.world.group : null, this.pois);
  }

  beatAt(chapterId, t) {
    let best = null;
    for (const b of BEATS) {
      if (b.chapter !== chapterId) continue;
      if (t < b.t - 0.03 || t > b.end + 1.3) continue;
      if (!best || b.t > best.t) best = b;
    }
    return best;
  }

  applyEmphasis() {
    for (const [key, list] of this.emphasis) {
      const on = key === this.beatPoi && this.beatLevel > 0.01;
      for (const entry of list) {
        entry.material.emissiveIntensity = on ? entry.base * (1 + 1.9 * this.beatLevel) : entry.base;
      }
    }
  }

  draw(t) {
    if (this.failed) throw new Error('WebGL context lost.');
    const ch = chapterAt(t);
    if (!ch) return;
    if (ch.id !== this.chapterId) {
      this.disposeWorld();
      this.world = buildWorld(ch.id);
      this.pois = this.world.pois;
      this.chapterId = ch.id;
      this.scene.add(this.world.group);
      this.shotId = null;
      this.beatPoi = null;
      this.beatLevel = 0;
      this.buildEmphasis();
    }
    const shot = shotAt(t);
    if (shot && shot.id !== this.shotId) {
      const poi = this.pois?.[shot.poi];
      if (!poi) {
        console.warn(`Missing POI ${shot.poi} in ${ch.id}`);
      } else {
        this.rig = shotRig(poi, shot.move || 'hold', Math.max(0.5, shot.end - shot.start), {t0: shot.start, t1: shot.end, el: shot.el});
        this.shotId = shot.id;
      }
    }
    if (!this.rig && this.pois) {
      const first = chapterAt(t).shots?.[0];
      if (first) {
        this.rig = shotRig(this.pois[first.poi], first.move || 'hold', Math.max(0.5, first.end - first.start), {t0: first.start, t1: first.end, el: first.el});
        this.shotId = first.id;
      }
    }
    const localT = shot ? t - shot.start : 0;
    this.world?.update?.(localT, t);
    const beat = this.beatAt(ch.id, t);
    this.beatPoi = beat ? beat.poi : null;
    this.beatLevel = beat ? clamp(1 - (t - beat.t) / 1.25, 0, 1) : 0;
    this.world?.setBeat?.(this.beatPoi, this.beatLevel);
    this.applyEmphasis();
    if (this.rig) this.rig.apply(t, this.camera);
    this.grade.uniforms.uTime.value = t;
    this.grade.uniforms.uFade.value = this.fade;
    this.composer.render();
  }

  setResolution(width, height) {
    this.canvas.width = width;
    this.canvas.height = height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.composer.setSize(width, height);
    this.bloom.setSize(width, height);
    this.grade.uniforms.uResolution.value.set(width, height);
  }

  setFade(v) {
    this.fade = v;
    this.grade.uniforms.uFade.value = v;
  }
}
