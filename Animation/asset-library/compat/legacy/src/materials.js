import * as THREE from '../../../../engine/vendor/three.module.js';

// Material factories and shader modifiers. Each factory returns a fresh
// material so assets never accidentally share mutable state.

/**
 * Standard PBR material factory.
 * @param {number} color  Hex color.
 * @param {number} [roughness=0.85]
 * @param {number} [metalness=0]
 * @param {object} [extra]  Additional MeshStandardMaterial params.
 */
export function standardMat(color, roughness = 0.85, metalness = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

/**
 * Unlit (basic) material. Useful for emissive details, contact shadows, and
 * flat graphic surfaces that should not respond to lighting.
 * @param {number} color  Hex color.
 * @param {number} [opacity=1]  Transparency; depthWrite is disabled when < 1.
 */
export function flatMat(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity === 1,
    side: THREE.DoubleSide,
  });
}

/**
 * Adds a deterministic per-pixel grain to a MeshStandardMaterial by patching
 * its shader via `onBeforeCompile`. Purely mathematical — no bitmaps.
 *
 * @param {THREE.MeshStandardMaterial} material  The material to modify (mutated).
 * @param {number} [amount=0.06]  Strength of the grain modulation.
 * @param {number} [frequency=36]  World-space grain density.
 * @returns {THREE.MeshStandardMaterial} The same material, patched.
 */
export function grain(material, amount = 0.06, frequency = 36) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vGrainWorld;\nvoid main() {')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGrainWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'varying vec3 vGrainWorld;\nvoid main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
float grainN = fract(sin(dot(floor(vGrainWorld.xz * ${frequency.toFixed(1)}), vec2(127.1,311.7))) * 43758.5453);
float grainFootprint = max(length(dFdx(vGrainWorld.xz)),length(dFdy(vGrainWorld.xz))) * ${frequency.toFixed(1)};
float grainFade = 1.0 - smoothstep(0.18,0.6,grainFootprint);
diffuseColor.rgb *= 1.0 + (grainN - 0.5) * ${amount.toFixed(3)} * grainFade;`);
  };
  material.customProgramCacheKey = () => `grain-${amount}-${frequency}`;
  return material;
}

/**
 * Procedural playa sand material: a MeshStandardMaterial with a tiled,
 * heightmap-like value-noise texture generated on a canvas. No image imports.
 * The noise produces soft dune scallops plus fine grain for readable detail.
 *
 * @returns {THREE.MeshStandardMaterial}
 */
export function sandMaterial() {
  const m = standardMat(0xb6a280, 0.96);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 wp;\nvoid main() {')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `varying vec3 wp;
 vec2 hash2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
 void main() {`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 vec2 p=wp.xz*.42;vec2 ip=floor(p),f=fract(p);float d1=10.,d2=10.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y));vec2 q=b+hash2(ip+b)*.65+.175-f;float d=dot(q,q);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
 float edge=smoothstep(.035,.12,d2-d1);float foot=max(length(dFdx(p)),length(dFdy(p)));edge=mix(edge,1.,smoothstep(.15,.7,foot));
 float grain=hash2(floor(wp.xz*1.7)).x;diffuseColor.rgb*=mix(.79,1.,edge)*(0.94+.08*grain);`);
  };
  m.customProgramCacheKey = () => 'sailing-playa-v1';
  return m;
}
