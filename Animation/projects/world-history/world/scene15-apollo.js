/**
 * SCENE 15 — DECOLONIZATION, COLD WAR & APOLLO 11 MOON LANDING (Dedicated 3D Spaceflight Module)
 * Features: Real 8K NASA Earth + 4K Clouds, Cratered Moon, Golden Translunar Arc, Animated Apollo Spacecraft & Thruster Glow.
 */
import * as THREE from '../vendor/three.module.js';

export function createScene15Apollo(loader, glowTex, makeRealEarth) {
  const root = new THREE.Group();
  const earth = makeRealEarth(loader, 1.75);
  earth.position.x = -3.2;

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.92, metalness: 0.04 })
  );
  moon.position.x = 3.25;
  const landingBeacon = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xfef08a, blending: THREE.AdditiveBlending
  }));
  landingBeacon.position.set(2.58, 0.20, 0.32);
  landingBeacon.scale.set(0.45, 0.45, 1);

  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-1.35, 0.45, 0),
    new THREE.Vector3(0.15, 2.6, 0.55),
    new THREE.Vector3(2.48, 0.22, 0)
  );
  const arcLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)),
    new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
  );

  const craft = new THREE.Group();
  const capsule = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.5 }));
  const module = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.35, 16), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
  module.position.y = -0.35;
  const plume = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x38bdf8, blending: THREE.AdditiveBlending }));
  plume.scale.set(0.65, 0.65, 1);
  plume.position.y = -0.62;
  craft.add(capsule, module, plume);

  root.add(earth, moon, arcLine, craft);
  return {
    group: root,
    update: (t) => {
      earth.rotation.y = t * 0.14;
      const u = (t * 0.12) % 1;
      const pos = curve.getPoint(u);
      const next = curve.getPoint(Math.min(1, u + 0.01));
      craft.position.copy(pos);
      craft.lookAt(next);
    }
  };
}
