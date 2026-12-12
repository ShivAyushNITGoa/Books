/**
 * SCENE 12 — SCIENTIFIC REVOLUTION & ENLIGHTENMENT (Dedicated 3D Solar Orrery Module)
 * Features: Blazing Sun, 8K NASA Earth + Moon, Mars, Asteroid Belt (600 rocks), Ringed Saturn, Keplerian Orbits.
 */
import * as THREE from '../vendor/three.module.js';

export function createScene12Orrery(loader, glowTex, makeRealEarth) {
  const root = new THREE.Group();
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.05, 44, 44), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xf59e0b, blending: THREE.AdditiveBlending }));
  sunGlow.scale.set(5.2, 5.2, 1);
  root.add(sun, sunGlow);

  // 600-particle Asteroid Belt between Mars & Saturn
  const beltCount = 600;
  const beltPos = new Float32Array(beltCount * 3);
  for (let i = 0; i < beltCount; i++) {
    const r = 3.7 + Math.random() * 0.55;
    const a = Math.random() * Math.PI * 2;
    beltPos[i * 3] = Math.cos(a) * r;
    beltPos[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
    beltPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.BufferAttribute(beltPos, 3));
  const belt = new THREE.Points(beltGeo, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.06, transparent: true, opacity: 0.75 }));
  root.add(belt);

  const pivots = [];
  const specs = [
    { r: 2.1, size: 0.36, realEarth: true, speed: 0.78 },
    { r: 3.2, size: 0.25, col: 0xef4444, speed: 0.50 },
    { r: 5.0, size: 0.52, col: 0xeab308, ring: true, speed: 0.26 }
  ];
  specs.forEach(p => {
    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(p.r, 0.015, 8, 108),
      new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.52 })
    );
    orbit.rotation.x = Math.PI / 2;
    const piv = new THREE.Group();
    piv.userData.speed = p.speed;
    const body = p.realEarth
      ? makeRealEarth(loader, p.size)
      : new THREE.Mesh(new THREE.SphereGeometry(p.size, 36, 36), new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.6 }));
    body.position.x = p.r;
    if (p.ring) {
      const sring = new THREE.Mesh(
        new THREE.TorusGeometry(p.size * 1.8, 0.075, 8, 72),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.85 })
      );
      sring.rotation.x = Math.PI * 0.4;
      body.add(sring);
      // 4 Galilean moons orbiting the outer giant
      for (let m = 0; m < 4; m++) {
        const moon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
        const ang = (m / 4) * Math.PI * 2;
        moon.position.set(Math.cos(ang) * (p.size * 2.5), 0.05, Math.sin(ang) * (p.size * 2.5));
        body.add(moon);
      }
    }
    piv.add(body);
    pivots.push(piv);
    root.add(orbit, piv);
  });

  return {
    group: root,
    update: (t) => {
      belt.rotation.y = t * 0.14;
      pivots.forEach(p => { p.rotation.y = t * p.userData.speed; });
    }
  };
}
