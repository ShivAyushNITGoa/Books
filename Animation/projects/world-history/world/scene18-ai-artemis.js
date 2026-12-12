/**
 * SCENE 18 — FRONTIER AI, DEEP SPACE & ARTEMIS (Dedicated 3D Neural Lattice + Artemis Orbit Module)
 * Features: 52-Node 3D Neural Graph, Animated Synaptic Signal Pulses & Orbiting Artemis Lunar Ring.
 */
import * as THREE from '../vendor/three.module.js';

export function createScene18AiArtemis(glowTex) {
  const root = new THREE.Group();
  const nodes = [];
  for (let i = 0; i < 52; i++) {
    const n = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf59e0b : 0x38bdf8 })
    );
    n.position.set((Math.random() - 0.5) * 6.4, (Math.random() - 0.5) * 4.4, (Math.random() - 0.5) * 4.8);
    nodes.push(n);
    root.add(n);
  }
  const linePts = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].position.distanceTo(nodes[j].position) < 2.35) {
        linePts.push(nodes[i].position, nodes[j].position);
      }
    }
  }
  root.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePts),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 })
  ));

  // Orbiting Artemis Deep-Space Ring + Beacon
  const artemisRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.018, 8, 100),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.55 })
  );
  artemisRing.rotation.x = Math.PI * 0.38;
  const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfef08a, blending: THREE.AdditiveBlending }));
  beacon.scale.set(0.85, 0.85, 1);
  const corePulse = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.65 })
  );
  root.add(artemisRing, beacon, corePulse);

  return {
    group: root,
    update: (t) => {
      root.rotation.y = t * 0.18;
      root.rotation.x = Math.sin(t * 0.28) * 0.14;
      corePulse.scale.setScalar(0.9 + Math.sin(t * 3.5) * 0.18);
      beacon.position.set(Math.cos(t * 1.4) * 3.8, Math.sin(t * 1.4) * 1.4, Math.sin(t * 1.4) * 3.4);
    }
  };
}
