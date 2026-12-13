// Dedicated 3D visual module for Volume 1 · Chapter 1 · Part 5 (Cosmic Dawn & Supernova Nucleosynthesis)
import * as THREE from '../../vendor/three.module.js';

export function createCosmicDawn3D() {
  const group = new THREE.Group();

  // 2,500-particle filamentary hydrogen cloud
  const N = 2500, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 1.5 + Math.random() * 7.5, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i*3] = r*Math.sin(ph)*Math.cos(th); pos[i*3+1] = r*Math.sin(ph)*Math.sin(th)*0.55; pos[i*3+2] = r*Math.cos(ph);
    const c = new THREE.Color().setHSL(0.56 + Math.random() * 0.12, 0.85, 0.62);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cloud = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  group.add(cloud);

  // Central Pop-III Blue Supergiant Star
  const star = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd })
  );
  group.add(star);

  // Multi-shell Supernova Shockwave (C, O, Si, Fe)
  const shells = [0x38bdf8, 0xfbbf24, 0xfb923c].map((hex) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 36, 36),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0, wireframe: true, blending: THREE.AdditiveBlending })
    );
    group.add(m);
    return m;
  });

  // 12 surrounding Pop-III blue companion stars igniting across the hydrogen web
  const companions = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshBasicMaterial({ color: 0xbae6fd }));
    const a = (i / 12) * Math.PI * 2, r = 3.2 + (i % 3) * 1.4;
    m.position.set(Math.cos(a) * r, ((i % 4) - 1.5) * 1.2, Math.sin(a) * r);
    group.add(m);
    companions.push({ mesh: m, thresh: 0.08 + i * 0.04 });
  }

  // Polar gamma-ray supernova jets
  const jetMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.35, 11, 16, 1, true), jetMat);
  group.add(jet);

  return {
    group,
    update(t, prog) {
      cloud.rotation.y = t * 0.12;
      companions.forEach((c) => {
        const s = Math.max(0, Math.min(1, (prog - c.thresh) * 5));
        c.mesh.scale.setScalar(s * (1 + Math.sin(t * 7 + c.thresh * 20) * 0.12));
      });
      if (prog < 0.72) {
        const s = 0.2 + Math.min(1, prog / 0.45) * 1.15 + Math.sin(t * 6) * 0.05;
        star.scale.setScalar(s);
        jetMat.opacity = 0;
        shells.forEach((sh) => { sh.material.opacity = 0; });
      } else {
        const k = (prog - 0.72) / 0.28;
        star.scale.setScalar(Math.max(0.05, 1.35 * (1 - k * 1.2)));
        jetMat.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.75;
        shells.forEach((sh, i) => {
          sh.scale.setScalar(1 + k * (7.5 + i * 2.4));
          sh.material.opacity = Math.max(0, 0.75 - k * 0.8);
          sh.rotation.y = t * (0.4 + i * 0.2);
        });
      }
    }
  };
}
