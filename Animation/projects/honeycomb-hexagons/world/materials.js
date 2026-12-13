// Cinematic PBR Procedural Materials & Golden-Hour PMREM Environment Map
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

function seedRand(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Procedural Golden-Hour Environment Map for realistic PBR reflections on honey, wax & water
export function createGoldenHourEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, '#1e3a8a');
  g.addColorStop(0.35, '#60a5fa');
  g.addColorStop(0.55, '#fde68a');
  g.addColorStop(0.70, '#f59e0b');
  g.addColorStop(1.0, '#3f3f1d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  // Bright golden sun disc in env map for crisp specular highlights on honey
  const sun = ctx.createRadialGradient(190, 58, 2, 190, 58, 26);
  sun.addColorStop(0, '#ffffff');
  sun.addColorStop(0.4, '#fef08a');
  sun.addColorStop(1, 'rgba(254,240,138,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  envScene.add(new THREE.Mesh(
    new THREE.SphereGeometry(50, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
  ));
  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

// Organic mottled beeswax bump + color texture
export function createBeeswaxMaterial() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seedRand(7721);
  ctx.fillStyle = '#eec865';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const shade = 205 + Math.floor(rng() * 45);
    ctx.fillStyle = `rgba(${shade},${shade - 36},${shade - 125},0.18)`;
    ctx.beginPath();
    ctx.arc(rng() * 256, rng() * 256, 1.2 + rng() * 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;

  return new THREE.MeshPhysicalMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.025,
    color: 0xf7d77a,
    emissive: 0x7c4a08,
    emissiveIntensity: 0.16,
    roughness: 0.36,
    metalness: 0.02,
    clearcoat: 0.42,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.35,
  });
}

// Deep translucent glossy liquid amber honey
export function createLiquidHoneyMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    emissive: 0x92400e,
    emissiveIntensity: 0.32,
    roughness: 0.04,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    reflectivity: 1.0,
    envMapIntensity: 1.8,
  });
}

// Weathered cedar wood grain texture for Langstroth frames, hives & barn
export function createWoodMaterial(baseHex = '#a47148') {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const rng = seedRand(3319);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = `rgba(40, 22, 10, ${0.06 + rng() * 0.12})`;
    ctx.fillRect(0, y, 256, 1 + rng() * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.03,
    roughness: 0.78,
    metalness: 0.04,
  });
}
