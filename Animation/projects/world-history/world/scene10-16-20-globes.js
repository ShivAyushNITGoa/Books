/**
 * 3D PHOTOREALISTIC WORLDS — SCENES 10, 12, 15, 16, 18, 20
 * Uses real 8K NASA Earth textures, 4K Clouds, GLSL Rayleigh Atmosphere, and custom 3D rigs.
 */
import * as THREE from '../vendor/three.module.js';
import { createScene12Orrery } from './scene12-orrery.js';
import { createScene15Apollo } from './scene15-apollo.js';
import { createScene18AiArtemis } from './scene18-ai-artemis.js';

function makeGlowTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeAtmoMat() {
  return new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.68 - dot(vN, vec3(0,0,1)), 3.2); gl_FragColor = vec4(0.28,0.68,1.0,1.0) * i * 1.3; }`,
    blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
  });
}

function makeRealEarth(loader, radius = 2.2) {
  const grp = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.MeshPhongMaterial({
      map: loader.load('./assets/earth/surface-8k.jpg'),
      bumpMap: loader.load('./assets/earth/relief-8k.jpg'),
      bumpScale: 0.05,
      specularMap: loader.load('./assets/earth/land-mask.png'),
      specular: new THREE.Color(0x38bdf8),
      shininess: 20
    })
  );
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.018, 48, 48),
    new THREE.MeshStandardMaterial({
      map: loader.load('./assets/earth/clouds-4k.png'),
      transparent: true, opacity: 0.72, depthWrite: false
    })
  );
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.08, 40, 40), makeAtmoMat());
  grp.add(earth, clouds, atmo);
  grp.userData.clouds = clouds;
  return grp;
}

export function create3DWorldScene(type) {
  const root = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const glowTex = makeGlowTex();

  if (type === 'columbian' || type === 'connected' || type === 'finale') {
    const earth = makeRealEarth(loader, 2.3);
    root.add(earth);
    const satellites = [];
    if (type === 'columbian' || type === 'connected') {
      const count = type === 'connected' ? 10 : 5;
      for (let i = 0; i < count; i++) {
        const r = 2.58 + i * 0.09;
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.016, 8, 96),
          new THREE.MeshBasicMaterial({
            color: type === 'columbian' ? 0xf59e0b : (i % 2 ? 0x38bdf8 : 0xfbbf24),
            transparent: true, opacity: 0.72
          })
        );
        arc.rotation.set(i * 0.65, i * 1.05, 0);
        const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowTex, color: type === 'columbian' ? 0xfef08a : 0x38bdf8, blending: THREE.AdditiveBlending
        }));
        beacon.scale.set(0.32, 0.32, 1);
        arc.add(beacon);
        satellites.push({ beacon, r, speed: 0.8 + i * 0.18 });
        root.add(arc);
      }
    }
    return {
      group: root,
      update: (t) => {
        root.rotation.y = t * 0.16;
        if (earth.userData.clouds) earth.userData.clouds.rotation.y = t * 0.06;
        satellites.forEach(s => {
          s.beacon.position.set(Math.cos(t * s.speed) * s.r, Math.sin(t * s.speed) * s.r, 0);
        });
      }
    };
  }

  if (type === 'orrery') return createScene12Orrery(loader, glowTex, makeRealEarth);
  if (type === 'apollo') return createScene15Apollo(loader, glowTex, makeRealEarth);
  return createScene18AiArtemis(glowTex);
}
