// Dedicated World Element: Rolling Valley Terrain, Mountain Ridges, Winding Stream & Sky Dome
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function seedRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function terrainHeight(x, z) {
  const valley = Math.sin(x * 0.025) * Math.cos(z * 0.025) * 2.2 + Math.sin(x * 0.07 + z * 0.05) * 0.55;
  const edgeDist = Math.max(0, Math.abs(x) - 55);
  const mountains = Math.pow(edgeDist / 45, 1.8) * 18;
  return -4.5 + valley + mountains;
}

function createMeadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seedRandom(402859);
  ctx.fillStyle = '#58783e';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24000; i++) {
    const g = 90 + Math.floor(rng() * 72);
    ctx.fillStyle = `rgba(${g - 18},${g + 18},${g - 38},${0.16 + rng() * 0.32})`;
    ctx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 2.5, 2 + rng() * 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(44, 44);
  return tex;
}

export function createSkyDome() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#1d4ed8');
  g.addColorStop(0.38, '#38bdf8');
  g.addColorStop(0.68, '#fde68a');
  g.addColorStop(1.0, '#fef3c7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.SphereGeometry(360, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
}

export function buildTerrain(scene) {
  const terrainGeo = new THREE.PlaneGeometry(600, 640, 80, 80);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i), z = posAttr.getZ(i) - 100;
    posAttr.setY(i, terrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, new THREE.MeshLambertMaterial({ map: createMeadowTexture() }));
  terrain.position.z = -100;
  scene.add(terrain);

  // Reflective sunlit meadow stream winding along the right valley flank
  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(22, -4.1, 55),
    new THREE.Vector3(17, -4.1, 25),
    new THREE.Vector3(24, -4.1, -5),
    new THREE.Vector3(19, -4.1, -35),
  ]);
  const streamMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8, roughness: 0.12, metalness: 0.1, clearcoat: 0.9, transparent: true, opacity: 0.85
  });
  const stream = new THREE.Mesh(new THREE.TubeGeometry(streamCurve, 32, 1.8, 8, false), streamMat);
  stream.scale.set(1, 0.12, 1);
  scene.add(stream);
}
